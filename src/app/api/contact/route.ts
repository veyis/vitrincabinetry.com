import { NextResponse } from "next/server";
import { getClientIP, getUserAgent, getGeolocationFromIP } from "@/lib/geolocation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Same format as vmpowerconstruction.com: forward leads to the PxlPeak
// /api/v1/leads platform (storage, fraud scoring, owner notification,
// customer auto-reply all handled there).

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_MAX_KEYS = 1_000;
const submissionTimestamps = new Map<string, number[]>();

function getRateLimitIP(req: Request): string {
  const vercelForwarded = req.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const first = vercelForwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return getClientIP(req);
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;

  // Prune stale timestamps for this IP
  const existing = (submissionTimestamps.get(ip) ?? []).filter((ts) => ts > cutoff);

  if (existing.length >= RATE_LIMIT_MAX_REQUESTS) {
    submissionTimestamps.set(ip, existing);
    const oldestActive = existing[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldestActive + RATE_LIMIT_WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  // Bound map size to avoid unbounded memory growth across long-lived warm lambdas
  if (!submissionTimestamps.has(ip) && submissionTimestamps.size >= RATE_LIMIT_MAX_KEYS) {
    for (const [key, timestamps] of submissionTimestamps) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        submissionTimestamps.delete(key);
      } else {
        submissionTimestamps.set(key, fresh);
      }
      if (submissionTimestamps.size < RATE_LIMIT_MAX_KEYS) break;
    }
    if (submissionTimestamps.size >= RATE_LIMIT_MAX_KEYS) {
      const oldestKey = submissionTimestamps.keys().next().value;
      if (oldestKey !== undefined) submissionTimestamps.delete(oldestKey);
    }
  }

  existing.push(now);
  submissionTimestamps.set(ip, existing);
  return { allowed: true, retryAfterSec: 0 };
}

const PROJECT_TYPE_LABEL: Record<string, string> = {
  stock: "Vitrin Stock cabinets",
  custom: "Vitrin Signature (custom kitchen)",
  kitchen: "Kitchen cabinets",
  bath: "Bath cabinets",
  "built-ins": "Built-ins / library / mudroom",
  "aging-in-place": "Aging-in-place cabinetry",
  remodeling: "Kitchen / bath remodeling",
  countertops: "Countertops",
  flooring: "Flooring",
  closets: "Custom closets",
  install: "Installation add-on",
  trade: "Trade pricing inquiry",
  other: "Other",
};

type ContactBody = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  audienceType?: string;
  projectType?: string;
  message?: string;
  honeypot?: string;
};

// The guide's short form (LeadMagnet) asks only for a first name and an email.
const LEAD_MAGNET_TYPE = "Lead Magnet Download";

const MAX_LENGTH = {
  firstName: 100,
  lastName: 100,
  email: 255,
  phone: 50,
  audienceType: 50,
  projectType: 100,
} as const;

function projectLabel(type: string): string {
  return Object.hasOwn(PROJECT_TYPE_LABEL, type) ? PROJECT_TYPE_LABEL[type] : type;
}

function isString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

export async function POST(req: Request) {
  const ipAddress = getRateLimitIP(req);
  const rateLimit = checkRateLimit(ipAddress);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many inquiries submitted. Please wait a few minutes and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSec) },
      },
    );
  }

  // A cross-site page can post text/plain without a CORS preflight, but not JSON.
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ error: "Invalid form data" }, { status: 415 });
  }

  let body: ContactBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  for (const [k, max] of Object.entries(MAX_LENGTH)) {
    const value: unknown = body[k as keyof typeof MAX_LENGTH];
    if (value !== undefined && (typeof value !== "string" || value.length > max)) {
      return NextResponse.json({ error: `Invalid field: ${k}` }, { status: 400 });
    }
  }

  const required: (keyof ContactBody)[] = ["firstName", "email", "projectType", "message"];
  if (body.projectType !== LEAD_MAGNET_TYPE) required.push("lastName");
  for (const k of required) {
    if (!isString(body[k])) {
      return NextResponse.json({ error: `Missing field: ${k}` }, { status: 400 });
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email!)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  if (body.message!.length > 5000) {
    return NextResponse.json({ error: "Message too long" }, { status: 400 });
  }

  // The portal (portal.pxlpeak.com/api/leads) when its key is set: it stores the lead, emails the recipients on
  // its website page and sends the visitor's thank-you. Without the key, the old service below runs unchanged.
  const portalKey = process.env.PORTAL_LEAD_KEY?.trim();
  if (portalKey) {
    const fields: Record<string, string> = {};
    const addField = (k: string, v: unknown) => {
      if (typeof v === "string" && v.trim()) fields[k] = v.trim().slice(0, 1000);
    };
    addField("project", projectLabel(body.projectType!));
    addField("audience", body.audienceType);
    addField("referrer", req.headers.get("referer"));
    try {
      const resp = await fetch(`${process.env.PORTAL_API_URL?.trim() || "https://portal.pxlpeak.com/api"}/leads`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${portalKey}`,
          "X-Visitor-IP": ipAddress.slice(0, 100),
        },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          form: "contact",
          name: `${body.firstName} ${body.lastName ?? ""}`.trim().slice(0, 200),
          email: body.email,
          phone: body.phone || undefined,
          message: body.message!.slice(0, 5000),
          fields,
          website: isString(body.honeypot) ? "filled" : "",
        }),
        signal: AbortSignal.timeout(15_000),
      });
      const result = (await resp.json().catch(() => ({}))) as { id?: string; error?: string };
      if (resp.status === 400) {
        return NextResponse.json({ error: result.error || "Please check your form details and try again." }, { status: 400 });
      }
      if (resp.status === 429) {
        return NextResponse.json({ error: "Too many inquiries submitted. Please wait a few minutes and try again." }, { status: 429 });
      }
      if (!resp.ok) {
        console.error("Portal leads API error:", resp.status);
        return NextResponse.json({ error: "Could not send message" }, { status: 500 });
      }
      // A filled trap field gets 200 with no id: answer as usual, so a bot sees nothing different.
      // For anyone else, no id means nothing confirms the lead was stored.
      if (!result.id && !isString(body.honeypot)) {
        console.error("Portal leads API did not confirm persistence");
        return NextResponse.json(
          { error: "We couldn't confirm your message. Please contact us before trying again." },
          { status: 502 },
        );
      }
      return NextResponse.json({ ok: true, id: result.id ?? crypto.randomUUID() });
    } catch (error) {
      console.error("Contact form error:", error);
      return NextResponse.json({ error: "Could not send message" }, { status: 500 });
    }
  }

  const apiUrl = process.env.PXLPEAK_API_URL;
  const apiKey = process.env.PXLPEAK_API_KEY;
  if (!apiUrl || !apiKey) {
    console.error("PXLPEAK_API_URL or PXLPEAK_API_KEY not configured");
    return NextResponse.json(
      { error: "Server configuration error. Please try again later." },
      { status: 500 },
    );
  }

  const userAgent = getUserAgent(req);
  const referrer = req.headers.get("referer") || undefined;

  // Best-effort geolocation — fraud scoring works without it
  let geoData: Awaited<ReturnType<typeof getGeolocationFromIP>> | null = null;
  try {
    geoData = await getGeolocationFromIP(ipAddress, req.headers);
  } catch {
    geoData = null;
  }

  const messageParts = [
    body.audienceType ? `Audience: ${body.audienceType}` : null,
    `Project: ${projectLabel(body.projectType!)}`,
    "",
    body.message!,
  ].filter((p): p is string => p !== null);

  const leadPayload: Record<string, unknown> = {
    name: `${body.firstName} ${body.lastName ?? ""}`.trim(),
    firstName: body.firstName,
    lastName: body.lastName,
    email: body.email,
    phone: body.phone || undefined,
    // PxlPeak caps message at 5000 chars; prefix lines can push us over
    message: messageParts.join("\n").slice(0, 5000),
    source: "contact_form",
    pageUrl: referrer,
    referrer,
    clientIP: ipAddress,
    clientUserAgent: userAgent,
    notifications: { admin: true, confirmation: true },
    // PxlPeak records and classifies honeypot hits, suppressing auto-replies.
    honeypots: body.honeypot ? { companyName: body.honeypot } : undefined,
  };

  if (geoData?.country) {
    leadPayload.geoData = {
      city: geoData.city || "Unknown",
      region: geoData.region || "Unknown",
      country: geoData.country || "Unknown",
      timezone: geoData.timezone,
      lat: geoData.latitude,
      lon: geoData.longitude,
      isp: geoData.isp,
    };
  }

  try {
    const resp = await fetch(`${apiUrl}/api/v1/leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "X-Forwarded-For": ipAddress,
        "User-Agent": userAgent,
      },
      body: JSON.stringify(leadPayload),
      signal: AbortSignal.timeout(15_000),
    });

    if (!resp.ok) {
      console.error("PxlPeak leads API error:", resp.status);
      if (resp.status === 422) {
        return NextResponse.json(
          { error: "Please check your form details and try again." },
          { status: 400 },
        );
      }
      return NextResponse.json({ error: "Could not send message" }, { status: 500 });
    }

    const result: unknown = await resp.json().catch(() => null);
    if (
      !result || typeof result !== "object" ||
      !("success" in result) || result.success !== true ||
      !("id" in result) || typeof result.id !== "string" || !result.id.trim()
    ) {
      console.error("PxlPeak leads API did not confirm persistence");
      return NextResponse.json(
        { error: "We couldn't confirm your message. Please contact us before trying again." },
        { status: 502 },
      );
    }
    return NextResponse.json({ ok: true, id: result.id });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json({ error: "Could not send message" }, { status: 500 });
  }
}
