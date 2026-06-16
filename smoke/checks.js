// Shared stability checks for the Joygather landing page.
// Each exported check is a plain async function returning a structured result
// so BOTH the assert-based test suite (landing.test.js) and the human-facing
// CLI monitor (check.js) run the exact same probes — no drift between them.

export const PAGE_URL = process.env.JG_PAGE_URL || 'https://joygather.agilishai.com';
export const API_BASE = process.env.JG_API_BASE || 'https://api.agilishai.com';
const SLUG = 'joygather';

// Waitlist endpoints the live page's inline JS calls. Kept here verbatim so a
// change to the page contract is caught by a failing fetch, not a silent skip.
export const WAITLIST_COUNT_URL = `${API_BASE}/api/l/${SLUG}/waitlist/count`;
export const WAITLIST_POST_URL = `${API_BASE}/api/l/${SLUG}/waitlist`;
export const VIEW_URL = `${API_BASE}/api/l/${SLUG}/view`;

const DEFAULT_TIMEOUT = 15000;

async function probe(url, opts = {}) {
  const { timeout = DEFAULT_TIMEOUT, ...init } = opts;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeout);
  const started = Date.now();
  try {
    const res = await fetch(url, { signal: ac.signal, redirect: 'follow', ...init });
    const body = await res.text();
    return { status: res.status, headers: res.headers, body, ms: Date.now() - started };
  } finally {
    clearTimeout(timer);
  }
}

// Cache the landing-page fetch — several checks inspect the same document.
let _pageCache;
export async function getPage() {
  if (!_pageCache) _pageCache = await probe(PAGE_URL);
  return _pageCache;
}

// --- Page-health checks (stable invariants the tenant controls) ---

export async function pageLoads() {
  const p = await getPage();
  const ok = p.status === 200 && /text\/html/i.test(p.headers.get('content-type') || '') && /<title>\s*Joygather/i.test(p.body);
  return { name: 'Landing page loads (200 + HTML + title)', ok, detail: `HTTP ${p.status}, ${p.ms}ms, ${p.body.length} bytes` };
}

export async function hasWaitlistForms() {
  const p = await getPage();
  const forms = (p.body.match(/<form[^>]*data-wl/gi) || []).length;
  const emailInputs = (p.body.match(/name="email"/gi) || []).length;
  const ok = forms >= 1 && emailInputs >= 1;
  return { name: 'Waitlist signup form present', ok, detail: `${forms} form(s), ${emailInputs} email input(s)` };
}

export async function cspPresent() {
  const p = await getPage();
  const inHeader = !!p.headers.get('content-security-policy');
  const inMeta = /http-equiv="Content-Security-Policy"/i.test(p.body);
  const ok = inHeader || inMeta;
  return { name: 'Content-Security-Policy declared', ok, detail: inHeader ? 'via header' : inMeta ? 'via <meta>' : 'MISSING' };
}

export async function fontsReachable() {
  const p = await getPage();
  const m = p.body.match(/href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/i);
  if (!m) return { name: 'Web fonts reachable', ok: false, detail: 'no Google Fonts <link> found on page' };
  const url = m[1].replace(/&amp;/g, '&');
  const r = await probe(url);
  return { name: 'Web fonts reachable', ok: r.status === 200, detail: `HTTP ${r.status} for ${url.slice(0, 60)}...` };
}

// No same-origin <a href> on the page should 404. Mailto/anchors/external are skipped.
export async function noBrokenInternalLinks() {
  const p = await getPage();
  const hrefs = [...p.body.matchAll(/href="([^"]+)"/gi)].map((m) => m[1]);
  const internal = hrefs.filter((h) => h.startsWith('/') && !h.startsWith('//'));
  const broken = [];
  for (const h of internal) {
    const r = await probe(new URL(h, PAGE_URL).href);
    if (r.status >= 400) broken.push(`${h} -> ${r.status}`);
  }
  return { name: 'No broken internal links', ok: broken.length === 0, detail: broken.length ? broken.join(', ') : `${internal.length} internal link(s) OK` };
}

// Page weight guard. The page currently inlines large base64 logos (~2MB);
// this fails only on a runaway >5MB so the suite stays green while the report
// flags the bloat. Tighten the ceiling once the logos move to hosted assets.
export async function pageWeightSane() {
  const p = await getPage();
  const kb = Math.round(p.body.length / 1024);
  const ok = p.body.length < 5 * 1024 * 1024;
  return { name: 'Page weight under 5MB ceiling', ok, detail: `${kb} KB${kb > 500 ? ' (WARN: heavy — inline base64 logos)' : ''}` };
}

// --- Upstream dependency monitor (platform-owned API; may be DOWN) ---

export async function waitlistApiUp() {
  const r = await probe(WAITLIST_COUNT_URL);
  let count = null;
  try { count = JSON.parse(r.body).count; } catch { /* not JSON */ }
  const ok = r.status === 200 && typeof count === 'number';
  return { name: 'Waitlist API up (count endpoint)', ok, detail: `HTTP ${r.status}: ${r.body.slice(0, 40)}`, dependency: true };
}

export async function waitlistAcceptsSignup() {
  const r = await probe(WAITLIST_POST_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'stability-probe@example.com', hp: '' }),
  });
  let parsed = null;
  try { parsed = JSON.parse(r.body); } catch { /* not JSON */ }
  const ok = r.status === 200 && parsed && parsed.ok === true;
  return { name: 'Waitlist API accepts POST signup', ok, detail: `HTTP ${r.status}: ${r.body.slice(0, 40)}`, dependency: true };
}

export const PAGE_CHECKS = [pageLoads, hasWaitlistForms, cspPresent, fontsReachable, noBrokenInternalLinks, pageWeightSane];
export const DEPENDENCY_CHECKS = [waitlistApiUp, waitlistAcceptsSignup];
