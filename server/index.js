'use strict';

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const employeesRouter = require('./routes/employees');
const filtersRouter   = require('./routes/filters');
const manpowerRouter  = require('./routes/manpower');
const analyticsRouter = require('./routes/analytics');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/employees',        employeesRouter);
app.use('/api/filters',          filtersRouter);
app.use('/api/manpower',         manpowerRouter);
app.use('/api/analytics',        analyticsRouter);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message || err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`[Server] Manpower Dashboard API running on http://localhost:${PORT}`);
});
