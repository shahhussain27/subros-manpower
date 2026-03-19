'use strict';

const express = require('express');
const router  = express.Router();
const fs      = require('fs');
const path    = require('path');

const DATA_FILE = path.join(__dirname, '../data/manpower_requirements.json');

function readData() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  try { return JSON.parse(raw); } catch { return []; }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

/**
 * GET /api/manpower
 * Returns filtered manpower requirements from JSON file.
 * Query params: department, section, month (YYYY-MM)
 */
router.get('/', (req, res) => {
  const { department, section, month } = req.query;
  let data = readData();

  if (department && department !== 'All Departments') {
    data = data.filter(r => r.department === department);
  }
  if (section && section !== 'All Sections') {
    data = data.filter(r => r.section === section);
  }
  if (month) {
    data = data.filter(r => r.month === month);
  }

  res.json(data);
});

/**
 * POST /api/manpower
 * Creates or updates a manpower requirement entry.
 * Body: { department, section, month, l1, l2, l3, l4 }
 * If same department + section + month exists → UPDATE, else → INSERT
 */
router.post('/', (req, res) => {
  const { department, section, month, l1, l2, l3, l4 } = req.body;

  if (!department || !section || !month) {
    return res.status(400).json({ error: 'department, section, and month are required.' });
  }

  const data = readData();

  const idx = data.findIndex(
    r => r.department === department && r.section === section && r.month === month
  );

  const entry = {
    department,
    section,
    month,
    l1: Number(l1) || 0,
    l2: Number(l2) || 0,
    l3: Number(l3) || 0,
    l4: Number(l4) || 0,
    updatedAt: new Date().toISOString(),
  };

  if (idx !== -1) {
    data[idx] = { ...data[idx], ...entry };
  } else {
    entry.createdAt = entry.updatedAt;
    data.push(entry);
  }

  writeData(data);
  res.json({ success: true, entry });
});

module.exports = router;
