// Lead delivery contract of POST /api/contact. `fetch` is stubbed: nothing leaves the machine.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { POST } from "../../src/app/api/contact/route.ts";
import { estimateSummary } from "../../src/lib/estimate-summary.ts";

const inquiry = {
  firstName: "Test",
  lastName: "Visitor",
  email: "visitor@example.test",
  projectType: "kitchen",
  message: "Hello",
};
const ENV_KEYS = ["PORTAL_LEAD_KEY", "PORTAL_API_URL", "PXLPEAK_API_URL", "PXLPEAK_API_KEY"];
const realFetch = globalThis.fetch;
const realConsoleError = console.error;
let sent;
let visitor = 0;

/** Point the route at one delivery path and answer its upstream call with `status` and `body`. */
function deliverVia(path, status, body) {
  if (path === "portal") {
    process.env.PORTAL_LEAD_KEY = "test-key";
    process.env.PORTAL_API_URL = "https://portal.invalid/api";
  } else {
    process.env.PXLPEAK_API_URL = "https://leads.invalid";
    process.env.PXLPEAK_API_KEY = "test-key";
  }
  globalThis.fetch = async (url, init) => {
    sent.push({ url: String(url), body: JSON.parse(init.body) });
    return Response.json(body, { status });
  };
}

// Each request gets its own address so the per-IP rate limit does not couple tests.
function submit(body, ip = `192.0.2.${++visitor}`) {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  sent = [];
  for (const key of ENV_KEYS) delete process.env[key];
  console.error = () => {};
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realConsoleError;
});

for (const [path, url] of [
  ["portal", "https://portal.invalid/api/leads"],
  ["pxlpeak", "https://leads.invalid/api/v1/leads"],
]) {
  test(`${path}: a valid inquiry is delivered once and returns the stored id`, async () => {
    deliverVia(path, 200, { success: true, id: "lead-1" });
    const res = await submit(inquiry);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true, id: "lead-1" });
    assert.equal(sent.length, 1);
    assert.equal(sent[0].url, url);
    assert.equal(sent[0].body.email, inquiry.email);
    assert.equal(sent[0].body.name, "Test Visitor");
  });

  test(`${path}: an upstream failure is never reported as success`, async () => {
    deliverVia(path, 500, {});
    const res = await submit(inquiry);
    assert.equal(res.status, 500);
    assert.equal((await res.json()).ok, undefined);
  });
}

test("pxlpeak: a 200 that does not confirm storage is an error", async () => {
  deliverVia("pxlpeak", 200, {});
  assert.equal((await submit(inquiry)).status, 502);
});

test("a missing field or a bad email is rejected before delivery", async () => {
  deliverVia("portal", 200, { id: "lead-1" });
  assert.equal((await submit({ ...inquiry, lastName: " " })).status, 400);
  assert.equal((await submit({ ...inquiry, email: "nope" })).status, 400);
  assert.equal(sent.length, 0);
});

test("the sixth submission from one address in ten minutes is limited", async () => {
  deliverVia("portal", 200, { id: "lead-1" });
  for (let i = 0; i < 5; i++) assert.equal((await submit(inquiry, "198.51.100.1")).status, 200);
  const limited = await submit(inquiry, "198.51.100.1");
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get("Retry-After")) > 0);
  assert.equal(sent.length, 5);
});

const guideRequest = {
  firstName: "Test",
  email: "visitor@example.test",
  projectType: "Lead Magnet Download",
  message: "Requested: cost guide",
};

for (const path of ["portal", "pxlpeak"]) {
  test(`${path}: the cost guide form, which has no last name, is delivered once`, async () => {
    deliverVia(path, 200, { success: true, id: "lead-2" });
    const res = await submit(guideRequest);
    assert.equal(res.status, 200);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].body.name, "Test");
  });
}

test("portal: a 200 with no id is an error unless the honeypot was filled", async () => {
  deliverVia("portal", 200, {});
  assert.equal((await submit(inquiry)).status, 502);
  assert.equal((await submit({ ...inquiry, honeypot: "Acme" })).status, 200);
});

test("wrong types and oversized fields are rejected before delivery", async () => {
  deliverVia("portal", 200, { id: "lead-1" });
  for (const bad of [{ phone: 4845550100 }, { audienceType: ["x"] }, { firstName: "a".repeat(101) }, { lastName: {} }]) {
    assert.equal((await submit({ ...inquiry, ...bad })).status, 400, JSON.stringify(bad).slice(0, 60));
  }
  assert.equal(sent.length, 0);
});

test("pxlpeak: a project type naming an object property is passed through as text", async () => {
  deliverVia("pxlpeak", 200, { success: true, id: "lead-1" });
  await submit({ ...inquiry, projectType: "toString" });
  assert.match(sent[0].body.message, /^Project: toString$/m);
});

test("a body not declared as JSON is refused, as a cross-site form post would be", async () => {
  deliverVia("portal", 200, { id: "lead-1" });
  const res = await POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "Content-Type": "text/plain", "x-forwarded-for": "203.0.113.9" },
      body: JSON.stringify(inquiry),
    }),
  );
  assert.equal(res.status, 415);
  assert.equal(sent.length, 0);
});

test("the estimator's choices become the opening of the contact message", () => {
  const params = new URLSearchParams({ town: "New Hope", layout: "L-Shaped", range: "$1 – $2" });
  assert.equal(
    estimateSummary(params),
    "From the kitchen estimator\nTown: New Hope\nLayout: L-Shaped\nEstimated range: $1 – $2\n\n",
  );
  assert.equal(estimateSummary(new URLSearchParams("type=kitchen")), "");
});
