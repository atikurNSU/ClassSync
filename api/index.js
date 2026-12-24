// Entry point on Vercel. This link is public, so demo mode is on unless DEMO_MODE says otherwise.
process.env.DEMO_MODE = process.env.DEMO_MODE || 'true';

const { app } = require('../backend/app');

module.exports = app;
