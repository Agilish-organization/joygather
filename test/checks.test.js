import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseLanding,
  evaluatePageLoad,
  classifyEndpoint,
  evaluateSignup,
  summarize,
} from "../lib/checks.js";

// A trimmed fixture mirroring the real Joygather landing page markup + JS wiring.
const LANDING_FIXTURE = `<!doctype html><html><head><title>Joygather</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans" rel="stylesheet">
<img src="data:image/png;base64,AAAA"></head><body>
<form class="waitlist" data-wl onsubmit="return false">
  <input type="email" name="email" required placeholder="you@email.com">
  <input type="text" name="hp" tabindex="-1">
  <button type="submit" class="wl-btn">Join the waitlist</button>
</form>
<script>(function(){
  var VIEW_URL="https://api.agilishai.com/api/l/joygather/view";
  var COUNT_URL="https://api.agilishai.com/api/l/joygather/waitlist/count";
  var WL_URL="https://api.agilishai.com/api/l/joygather/waitlist";
})();</script></body></html>`;

test("parseLanding extracts title, form parts, and endpoints", () => {
  const lp = parseLanding(LANDING_FIXTURE);
  assert.equal(lp.title, "Joygather");
  assert.equal(lp.hasWaitlistForm, true);
  assert.equal(lp.hasEmailInput, true);
  assert.equal(lp.hasHoneypot, true);
  assert.equal(lp.hasSubmitButton, true);
  assert.equal(lp.endpoints.waitlist, "https://api.agilishai.com/api/l/joygather/waitlist");
  assert.equal(lp.endpoints.count, "https://api.agilishai.com/api/l/joygather/waitlist/count");
  assert.equal(lp.endpoints.view, "https://api.agilishai.com/api/l/joygather/view");
});

test("parseLanding ignores inline data: URIs, keeps external assets", () => {
  const lp = parseLanding(LANDING_FIXTURE);
  assert.deepEqual(lp.externalAssets, ["https://fonts.googleapis.com/css2?family=DM+Sans"]);
});

test("evaluatePageLoad passes only on 200 text/html", () => {
  assert.equal(evaluatePageLoad({ status: 200, contentType: "text/html; charset=utf-8", body: "x" }).ok, true);
  assert.equal(evaluatePageLoad({ status: 500, contentType: "text/html", body: "" }).ok, false);
  assert.equal(evaluatePageLoad({ status: 200, contentType: "application/json", body: "{}" }).ok, false);
});

test("classifyEndpoint flags the 'Site not built yet' outage", () => {
  const c = classifyEndpoint({ status: 404, contentType: "text/plain", body: "Site not built yet" });
  assert.equal(c.ok, false);
  assert.equal(c.notBuilt, true);
  assert.match(c.reason, /not provisioned/i);
});

test("classifyEndpoint flags 405 Method Not Allowed", () => {
  const c = classifyEndpoint({ status: 405, contentType: "text/plain", body: "Method Not Allowed" });
  assert.equal(c.ok, false);
  assert.match(c.reason, /405/);
});

test("classifyEndpoint accepts healthy JSON", () => {
  const c = classifyEndpoint({ status: 200, contentType: "application/json", body: '{"count":12}' });
  assert.equal(c.ok, true);
  assert.equal(c.isJson, true);
});

test("evaluateSignup: success only when JSON ok:true", () => {
  const ok = evaluateSignup({ status: 200, contentType: "application/json", body: '{"ok":true}' });
  assert.equal(ok.submits, true);
  assert.match(ok.userFacing, /on the list/);
});

test("evaluateSignup: outage body is a failure with visitor-facing error", () => {
  const bad = evaluateSignup({ status: 404, contentType: "text/plain", body: "Site not built yet" });
  assert.equal(bad.submits, false);
  assert.match(bad.userFacing, /try again/i);
  assert.match(bad.reason, /not provisioned/i);
});

test("evaluateSignup: 200 with ok:false does not count as submitted", () => {
  const r = evaluateSignup({ status: 200, contentType: "application/json", body: '{"ok":false,"message":"bad email"}' });
  assert.equal(r.submits, false);
});

test("summarize gates pass on critical checks only", () => {
  const s = summarize([
    { name: "a", ok: true, critical: true },
    { name: "b", ok: false, critical: false }, // non-critical warn
  ]);
  assert.equal(s.pass, true);
  assert.equal(s.passed, 1);
  assert.equal(s.failed, 1);

  const s2 = summarize([{ name: "c", ok: false, critical: true }]);
  assert.equal(s2.pass, false);
  assert.deepEqual(s2.criticalFailed, ["c"]);
});
