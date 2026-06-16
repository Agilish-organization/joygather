#!/usr/bin/env node
// Human-facing stability monitor. Runs every probe and prints a report.
// Exit code: non-zero only if a PAGE-health check fails (the tenant's
// responsibility). A downed upstream dependency (the platform-owned waitlist
// API) is reported loudly but does NOT fail the run — it is tracked separately
// as a platform bug, not a tenant regression.
import { PAGE_CHECKS, DEPENDENCY_CHECKS, PAGE_URL } from './checks.js';

async function run(checks) {
  const results = [];
  for (const fn of checks) {
    try {
      results.push(await fn());
    } catch (err) {
      results.push({ name: fn.name, ok: false, detail: `threw: ${err.message}`, dependency: false });
    }
  }
  return results;
}

function print(title, results) {
  console.log(`\n${title}`);
  for (const r of results) {
    console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name} — ${r.detail}`);
  }
}

const page = await run(PAGE_CHECKS);
const deps = await run(DEPENDENCY_CHECKS);

console.log(`Joygather landing-page stability check — ${PAGE_URL}`);
print('Page health (tenant-owned):', page);
print('Upstream dependencies (platform-owned):', deps);

const pageFails = page.filter((r) => !r.ok);
const depFails = deps.filter((r) => !r.ok);
console.log('');
if (depFails.length) {
  console.log(`WARNING: ${depFails.length} upstream dependency check(s) failing — waitlist signup is degraded. Tracked as a platform bug, not a tenant regression.`);
}
if (pageFails.length) {
  console.log(`FAIL: ${pageFails.length} page-health check(s) failing.`);
  process.exit(1);
}
console.log('OK: all page-health checks passing.');
