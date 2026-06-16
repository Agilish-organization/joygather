'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

// No DATABASE_URL in CI: the app must still render (count degrades to 0).
delete process.env.DATABASE_URL;
process.env.COMPANY_ID = '18';

const app = require('../server');
const { isValidEmail } = require('../lib/validate');
const { page } = require('../lib/layout');

const PIXEL_SRC = 'src="https://api.agilishai.com/api/px.js" data-pixel="pk_ca9ebe37ffa7952a6d47d688"';

function request(server, { method = 'GET', path = '/', body, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const data = body !== undefined ? body : null;
    const req = http.request(
      { host: addr.address === '::' ? '127.0.0.1' : addr.address, port: addr.port, method, path, headers },
      (res) => {
        let buf = '';
        res.on('data', (c) => (buf += c));
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: buf }));
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function withServer(fn) {
  return new Promise((resolve, reject) => {
    const server = app.listen(0, async () => {
      try {
        await fn(server);
        resolve();
      } catch (e) {
        reject(e);
      } finally {
        server.close();
      }
    });
  });
}

test('isValidEmail accepts good and rejects bad addresses', () => {
  assert.ok(isValidEmail('a@b.co'));
  assert.ok(isValidEmail('first.last@example.com'));
  assert.ok(!isValidEmail('nope'));
  assert.ok(!isValidEmail('a@b'));
  assert.ok(!isValidEmail(''));
  assert.ok(!isValidEmail(null));
});

test('every page carries the analytics pixel, consent banner, and privacy link', () => {
  const html = page({ title: 'X', body: '<p>hi</p>' });
  assert.ok(html.includes(PIXEL_SRC), 'pixel tag present');
  assert.ok(html.includes('id="consent-accept"'), 'consent accept button present');
  assert.ok(html.includes('id="consent-decline"'), 'consent decline button present');
  assert.ok(html.includes('aicPmf.consent'), 'consent wired to aicPmf');
  assert.ok(html.includes('href="/privacy"'), 'privacy linked');
});

test('GET / renders the landing page with a working waitlist form', async () => {
  await withServer(async (server) => {
    const res = await request(server, { path: '/' });
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.includes('Joygather'));
    assert.ok(res.body.includes('action="/waitlist"'), 'waitlist form posts to /waitlist');
    assert.ok(res.body.includes(PIXEL_SRC), 'landing carries pixel');
    assert.ok(!/undefined|NaN/.test(res.body), 'no undefined/NaN leaks');
  });
});

test('GET /privacy discloses the analytics pixel', async () => {
  await withServer(async (server) => {
    const res = await request(server, { path: '/privacy' });
    assert.strictEqual(res.status, 200);
    assert.ok(/analytics pixel/i.test(res.body), 'pixel disclosed');
    assert.ok(/Do-Not-Track/i.test(res.body));
    assert.ok(/Draft/i.test(res.body), 'marked as draft');
  });
});

test('POST /waitlist with a bad email redirects (PRG) to a page, not JSON', async () => {
  await withServer(async (server) => {
    const res = await request(server, {
      method: 'POST',
      path: '/waitlist',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'email=not-an-email',
    });
    assert.strictEqual(res.status, 303);
    assert.ok(res.headers.location.startsWith('/?msg='), 'redirects back to home with a message');
  });
});

test('GET /api/waitlist/count returns JSON with a numeric count', async () => {
  await withServer(async (server) => {
    const res = await request(server, { path: '/api/waitlist/count' });
    const json = JSON.parse(res.body);
    assert.strictEqual(typeof json.count, 'number');
  });
});

test('unknown API path returns JSON 404', async () => {
  await withServer(async (server) => {
    const res = await request(server, { path: '/api/nope' });
    assert.strictEqual(res.status, 404);
    assert.ok(JSON.parse(res.body).error);
  });
});
