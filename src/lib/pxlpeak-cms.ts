import { projects, type Project } from "@/lib/projects";

/**
 * Typed PxlPeak OS CMS adapter for vitrincabinetry.com (Next.js 16 ISR).
 *
 * When `PXLPEAK_CMS_API` is unset, returns the existing static `projects`
 * unchanged. Runtime refreshes throw on API errors so Next.js ISR keeps
 * serving its last good cached page (Fault 3 discipline).
 */

export const PXLPEAK_SITE_KEY =
  process.env.PXLPEAK_SITE_KEY?.trim() || "vitrincabinetry";
export const PXLPEAK_CMS_TAG = `pxlpeak:${PXLPEAK_SITE_KEY}`;
export const SIGNATURE_HEADER = "x-pxlpeak-signature";

const SIGNATURE_MAX_AGE_SECONDS = 300;
const FETCH_TIMEOUT_MS = 8_000;
const textEncoder = new TextEncoder();

export type CmsGalleryPhoto = {
  url: string;
  alt: string;
  width: number;
  height: number;
};

export type LiveProject = Project & {
  /** Real R2 gallery photos when published from PxlPeak OS. */
  photos?: CmsGalleryPhoto[];
};

type CmsImage = {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
};

type CmsPublishedItem = {
  id: string;
  type: string;
  slug: string;
  locale?: string;
  title: string;
  data: Record<string, unknown>;
  seo?: {
    title?: string;
    description?: string;
    image?: CmsImage | null;
    hidden?: boolean;
  };
  publishedAt?: string;
};

type CmsPublishedSite = {
  site: { key: string; name: string; domain: string | null };
  updatedAt: string;
  items: CmsPublishedItem[];
};

export type LoadCmsOptions = {
  allowStaticFallback?: boolean;
};

function cmsApiBase(): string | null {
  const raw = process.env.PXLPEAK_CMS_API?.trim();
  return raw ? raw.replace(/\/+$/, "") : null;
}

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, textEncoder.encode(message)),
  );
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyRefreshSignature(
  secret: string,
  body: string,
  signature: string | null,
  siteKey = PXLPEAK_SITE_KEY,
  now = Date.now(),
): Promise<boolean> {
  const [t, sig] = (signature ?? "").split(".");
  if (!secret || !t || !sig || !/^\d{1,12}$/.test(t)) return false;
  if (Math.abs(now / 1000 - Number(t)) > SIGNATURE_MAX_AGE_SECONDS) return false;
  const expected = await hmacHex(secret, `${t}.refresh:${siteKey}.${body}`);
  return sameText(sig, expected);
}

function isValidCmsSite(value: unknown, expectedKey: string): value is CmsPublishedSite {
  if (!value || typeof value !== "object") return false;
  const site = (value as { site?: { key?: unknown }; items?: unknown }).site;
  const items = (value as { items?: unknown }).items;
  return Boolean(site && site.key === expectedKey && Array.isArray(items));
}

export async function loadCmsSite(
  opts: LoadCmsOptions = {},
): Promise<CmsPublishedSite | null> {
  const api = cmsApiBase();
  if (!api) return null;

  try {
    const res = await fetch(`${api}/v1/sites/${PXLPEAK_SITE_KEY}`, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      next: { tags: [PXLPEAK_CMS_TAG], revalidate: 86_400 },
    } as RequestInit);
    if (!res.ok) throw new Error(`PxlPeak CMS API returned ${res.status}`);
    const payload: unknown = await res.json();
    if (!isValidCmsSite(payload, PXLPEAK_SITE_KEY)) {
      throw new Error("PxlPeak CMS API returned an invalid site payload");
    }
    return payload;
  } catch (error) {
    if (!opts.allowStaticFallback) throw error;
    console.warn(
      `[pxlpeak-cms] falling back to static content for ${PXLPEAK_SITE_KEY}:`,
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0)
    .map((s) => s.trim());
}

function parsePhotos(value: unknown, fallbackAlt: string): CmsGalleryPhoto[] {
  if (!Array.isArray(value)) return [];
  const photos: CmsGalleryPhoto[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const img = raw as Partial<CmsImage>;
    if (typeof img.url !== "string" || !/^https?:\/\//.test(img.url)) continue;
    photos.push({
      url: img.url,
      alt: (typeof img.alt === "string" && img.alt.trim()) || fallbackAlt,
      width: typeof img.width === "number" && img.width > 0 ? Math.round(img.width) : 1600,
      height: typeof img.height === "number" && img.height > 0 ? Math.round(img.height) : 1200,
    });
  }
  return photos;
}

function cmsItemToProject(item: CmsPublishedItem, base?: Project): LiveProject {
  const title = item.title.trim() || base?.title || item.slug;
  const summary =
    (typeof item.data.summary === "string" && item.data.summary.trim()) ||
    item.seo?.description?.trim() ||
    base?.summary ||
    title;
  const story =
    (typeof item.data.body === "string" && item.data.body.trim()) ||
    base?.story ||
    summary;
  const location =
    typeof item.data.location === "string" && item.data.location.trim()
      ? item.data.location.trim()
      : base?.town || "Bucks & Lehigh Valley";
  const materials = stringList(item.data.materials);
  const features = stringList(item.data.features);
  const photos = parsePhotos(item.data.photos, title);
  const year = item.publishedAt
    ? Number(item.publishedAt.slice(0, 4)) || base?.year || 2026
    : base?.year || 2026;

  return {
    slug: item.slug,
    title,
    town: location,
    style: materials[0] ?? base?.style ?? "Custom Cabinetry",
    year,
    scope: features.length > 0 ? features : base?.scope ?? ["Custom Cabinetry"],
    summary,
    story,
    image: photos[0]?.url ?? base?.image ?? "/images/heros/navy-blue-custom-kitchen-cabinets-twilight.png",
    category: base?.category ?? "custom-kitchens",
    photos: photos.length > 0 ? photos : undefined,
  };
}

export async function getLiveProjects(opts?: LoadCmsOptions): Promise<LiveProject[]> {
  const cms = await loadCmsSite(opts);
  if (!cms) return projects;

  const cmsProjects = cms.items.filter(
    (item) => item.type === "project" && (!item.locale || item.locale === "en") && !item.seo?.hidden,
  );
  if (cmsProjects.length === 0) return projects;

  const cmsBySlug = new Map(cmsProjects.map((item) => [item.slug, item]));
  const staticSlugs = new Set(projects.map((p) => p.slug));

  const newFromCms = cmsProjects
    .filter((item) => !staticSlugs.has(item.slug))
    .map((item) => cmsItemToProject(item));

  const mergedStatic = projects.map((p) => {
    const override = cmsBySlug.get(p.slug);
    return override ? cmsItemToProject(override, p) : p;
  });

  return [...newFromCms, ...mergedStatic];
}

export async function getLiveProject(
  slug: string,
  opts?: LoadCmsOptions,
): Promise<LiveProject | undefined> {
  const live = await getLiveProjects(opts);
  return live.find((p) => p.slug === slug);
}
