// Vercel serverless entry point for /api/chat
// Reuses the existing Express app from backend/server.js
const app = require('../backend/server');

module.exports = app;
