'use strict';

require('dotenv').config();

const path = require('path');
const express = require('express');

const pages = require('./routes/pages');
const { router: waitlistRouter } = require('./routes/waitlist');

const app = express();

app.disable('x-powered-by');
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', waitlistRouter);
app.use('/', pages);

// 404 — keep it on-brand and HTML for browsers, JSON for API paths.
app.use((req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'not found' });
  res.status(404).type('html').send('<p style="font:16px system-ui;padding:40px">Page not found. <a href="/">Go home</a>.</p>');
});

// Centralized error handler so a thrown route never leaks a stack trace.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('unhandled error:', err);
  res.status(500).type('html').send('<p style="font:16px system-ui;padding:40px">Something went wrong. <a href="/">Go home</a>.</p>');
});

const PORT = parseInt(process.env.PORT || '3000', 10);

// Export the app so tests can mount it without binding a port; only listen when run directly.
if (require.main === module) {
  app.listen(PORT, () => console.log(`Joygather listening on :${PORT}`));
}

module.exports = app;
