const test = require('node:test');
const assert = require('node:assert');
const { nextBirthday } = require('../lib/dates');

// Fixed reference day so the assertions are deterministic regardless of when tests run.
const TODAY = new Date('2026-06-16T12:00:00Z');

test('birthday today => 0 days until, correct age', () => {
  const r = nextBirthday('2000-06-16', TODAY);
  assert.strictEqual(r.daysUntil, 0);
  assert.strictEqual(r.turningAge, 26);
});

test('birthday later this year => positive days, age this year', () => {
  const r = nextBirthday('2000-06-20', TODAY);
  assert.strictEqual(r.daysUntil, 4);
  assert.strictEqual(r.turningAge, 26);
});

test('birthday already passed this year => rolls to next year', () => {
  const r = nextBirthday('2000-06-10', TODAY);
  assert.strictEqual(r.daysUntil, 359);
  assert.strictEqual(r.turningAge, 27);
  assert.strictEqual(r.date.getUTCFullYear(), 2027);
});

test('tomorrow => 1 day', () => {
  const r = nextBirthday('1990-06-17', TODAY);
  assert.strictEqual(r.daysUntil, 1);
});
