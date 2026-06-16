// Live end-to-end stability check for the Joygather landing page.
//
//   node check.js                 # check the production landing page
//   BASE_URL=https://... node check.js
//   PROBE_SIGNUP=0 node check.js  # skip the synthetic signup POST
//
// Exits 0 when all critical checks pass, 1 otherwise — usable as a CI gate.

import {
  parseLanding,
  evaluatePageLoad,
  classifyEndpoint,
  evaluateSignup,
  summarize,
} from "./lib/checks.js";

const BASE_URL = process.env.BASE_URL || "https://joygather.agilishai.com";
const PROBE_SIGNUP = process.env.PROBE_SIGNUP !== "0";
// Clearly synthetic + filterable so a real waitlist stays clean once it works.
const PROBE_EMAIL =
  process.env.PROBE_EMAIL || "stability-check+task287@joygather.agilishai.com";
const TIMEOUT_MS = Number(process.env.TIMEOUT_MS || 20000);

async function get(url, opts = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal, ...opts });
    const body = await res.text();
    return { status: res.status, contentType: res.headers.get("content-type"), body };
  } catch (e) {
    return { status: 0, contentType: null, body: "", error: String(e) };
  } finally {
    clearTimeout(t);
  }
}

function line(c) {
  return `${c.ok ? "PASS" : c.critical ? "FAIL" : "WARN"}  ${c.name} — ${c.detail}`;
}

async function main() {
  const checks = [];
  const add = (name, ok, critical, detail) => checks.push({ name, ok, critical, detail });

  // 1. Landing page loads.
  const page = await get(BASE_URL);
  const load = evaluatePageLoad(page);
  add("page-load", load.ok, true, load.reason);

  // 2. Page structure / signup form present.
  const lp = parseLanding(page.body);
  add("page-title", lp.title === "Joygather", false, `title=${JSON.stringify(lp.title)}`);
  add(
    "signup-form-present",
    lp.hasWaitlistForm && lp.hasEmailInput && lp.hasSubmitButton,
    true,
    `form=${lp.hasWaitlistForm} email-input=${lp.hasEmailInput} submit=${lp.hasSubmitButton} honeypot=${lp.hasHoneypot}`
  );

  // 3. External assets reachable (fonts etc.). Inline data: images need no check.
  const assets = [...new Set(lp.externalAssets.filter((u) => /\.(css|js|png|jpe?g|svg|webp|woff2?)/i.test(u) || /css2\?/i.test(u)))];
  if (assets.length === 0) {
    add("assets-reachable", true, false, "no external linked assets (images inline)");
  } else {
    const results = await Promise.all(assets.map((u) => get(u, { method: "GET" }).then((r) => ({ u, s: r.status }))));
    const broken = results.filter((r) => r.s !== 200);
    add(
      "assets-reachable",
      broken.length === 0,
      false,
      broken.length === 0
        ? `${results.length} external asset(s) OK`
        : `broken: ${broken.map((b) => `${b.u} (${b.s})`).join(", ")}`
    );
  }

  // 4. Waitlist count endpoint.
  if (lp.endpoints.count) {
    const c = classifyEndpoint(await get(lp.endpoints.count));
    add("waitlist-count-endpoint", c.ok, false, `${lp.endpoints.count} — ${c.reason}`);
  }

  // 5. Email signup submits successfully — the heart of the task.
  if (PROBE_SIGNUP && lp.endpoints.waitlist) {
    const res = await get(lp.endpoints.waitlist, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: PROBE_EMAIL, hp: "" }),
    });
    const sig = evaluateSignup(res);
    add(
      "signup-submits",
      sig.submits,
      true,
      `POST ${lp.endpoints.waitlist} — ${sig.reason} | visitor sees: "${sig.userFacing}"`
    );
  } else if (!lp.endpoints.waitlist) {
    add("signup-submits", false, true, "could not find waitlist endpoint in page");
  }

  const summary = summarize(checks);
  console.log(`\nJoygather landing-page stability check — ${BASE_URL}\n`);
  for (const c of checks) console.log(line(c));
  console.log(
    `\n${summary.pass ? "OVERALL: PASS" : "OVERALL: FAIL"} — ${summary.passed}/${summary.total} checks passed` +
      (summary.criticalFailed.length ? `; critical failures: ${summary.criticalFailed.join(", ")}` : "")
  );
  process.exit(summary.pass ? 0 : 1);
}

main();
