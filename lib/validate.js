'use strict';

// Pragmatic email check — good enough to reject obvious garbage without
// rejecting valid-but-unusual addresses. Real verification happens at send time.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(value) {
  return typeof value === 'string' && value.length <= 254 && EMAIL_RE.test(value.trim());
}

module.exports = { isValidEmail };
