// Pure, side-effect-free evaluators for the landing-page stability check.
// Kept network-free so they can be unit-tested deterministically against
// fixtures; the live probing lives in check.js.

// Pull the waitlist wiring out of the rendered landing-page HTML rather than
// hardcoding URLs — the check must follow whatever the page actually ships.
export function parseLanding(html) {
  const str = String(html || "");
  const titleMatch = str.match(/<title>([^<]*)<\/title>/i);
  const url = (name) => {
    const m = str.match(new RegExp(name + '\\s*=\\s*"([^"]+)"'));
    return m ? m[1] : null;
  };
  return {
    title: titleMatch ? titleMatch[1].trim() : null,
    hasWaitlistForm: /<form[^>]*data-wl/i.test(str),
    hasEmailInput: /<input[^>]*type="email"[^>]*name="email"/i.test(str),
    hasHoneypot: /<input[^>]*name="hp"/i.test(str),
    hasSubmitButton: /<button[^>]*type="submit"/i.test(str),
    endpoints: {
      view: url("VIEW_URL"),
      count: url("COUNT_URL"),
      waitlist: url("WL_URL"),
    },
    // Every external asset reference except inline data: URIs.
    externalAssets: [...str.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/gi)]
      .map((m) => m[1])
      .filter((u) => !/^data:/i.test(u)),
  };
}

// Decide whether a fetched page is a healthy HTML document.
export function evaluatePageLoad({ status, contentType, body }) {
  const ok = status === 200 && /text\/html/i.test(contentType || "");
  return {
    ok,
    status,
    reason: ok
      ? "Page returned 200 text/html"
      : `Expected 200 text/html, got ${status} ${contentType || ""}`.trim(),
    hasBody: String(body || "").length > 0,
  };
}

function looksJson(contentType, body) {
  if (/application\/json/i.test(contentType || "")) return true;
  const t = String(body || "").trim();
  return t.startsWith("{") || t.startsWith("[");
}

// Classify an API endpoint response. The platform serves "Site not built yet"
// (HTTP 404) and a Cloudflare 405 when the landing backend is not provisioned —
// surface that explicitly so the report explains *why* signup is down.
export function classifyEndpoint({ status, contentType, body }) {
  const notBuilt = /site not built yet/i.test(String(body || ""));
  const reachable = typeof status === "number" && status > 0;
  const isJson = looksJson(contentType, body);
  const ok = status === 200 && isJson;
  let reason;
  if (!reachable) reason = "No response (network error)";
  else if (notBuilt) reason = `Backend not provisioned ("Site not built yet", HTTP ${status})`;
  else if (status === 405) reason = "Method Not Allowed (HTTP 405) — route does not accept this method";
  else if (status !== 200) reason = `HTTP ${status}`;
  else if (!isJson) reason = "HTTP 200 but body is not JSON";
  else reason = "OK";
  return { reachable, ok, isJson, notBuilt, status, reason };
}

// The core task assertion: did the email signup submit successfully? The page's
// own handler treats a JSON {ok:true} as success and anything else as an error
// the visitor sees ("Network error — try again."). Mirror that here.
export function evaluateSignup({ status, contentType, body }) {
  const cls = classifyEndpoint({ status, contentType, body });
  let parsed = null;
  if (cls.isJson) {
    try {
      parsed = JSON.parse(String(body));
    } catch {
      parsed = null;
    }
  }
  const submits = status === 200 && !!parsed && parsed.ok === true;
  return {
    submits,
    status,
    // What a real visitor would experience on submit.
    userFacing: submits
      ? "You’re on the list ✓"
      : "Network error — try again.",
    reason: submits ? "Signup accepted (JSON ok:true)" : cls.reason,
  };
}

// Roll individual checks up into a single verdict. `critical` checks gate the
// overall pass/fail and the CLI exit code.
export function summarize(checks) {
  const failed = checks.filter((c) => !c.ok);
  const criticalFailed = failed.filter((c) => c.critical);
  return {
    pass: criticalFailed.length === 0,
    total: checks.length,
    passed: checks.length - failed.length,
    failed: failed.length,
    criticalFailed: criticalFailed.map((c) => c.name),
  };
}
