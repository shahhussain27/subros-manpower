'use strict';

const express = require('express');
const router  = express.Router();
const { getPool, sql } = require('../db');
const fs   = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/manpower_requirements.json');

function readManpower() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')); } catch { return []; }
}

// ─── Shared filter builder ─────────────────────────────────────────────────────
function buildFilters(query, request, tableAlias = '') {
  const { department, section, startDate, endDate } = query;
  const col = (name) => tableAlias ? `${tableAlias}.${name}` : name;
  let where = `${col('branchcode')} = 'P004' AND ${col('DirectIndirect')} = 'Direct'`;

  if (department && department !== 'All Departments') {
    request.input('department', sql.NVarChar, department);
    where += ` AND ${col('department')} = @department`;
  }
  if (section && section !== 'All Sections') {
    request.input('section', sql.NVarChar, section);
    where += ` AND ${col('Division_Name')} = @section`;
  }
  if (startDate) {
    request.input('startDate', sql.Date, startDate);
    where += ` AND ${col('AttendanceDate')} >= @startDate`;
  }
  if (endDate) {
    request.input('endDate', sql.Date, endDate);
    where += ` AND ${col('AttendanceDate')} <= @endDate`;
  }
  return where;
}

// ─── 1. TIE vs Actual ────────────────────────────────────────────────────────
/**
 * GET /api/analytics/tie-vs-actual
 * Returns daily count of present employees vs required (from JSON).
 * Removed: OT, TIE Plan, TIE Plan after staggered (per spec)
 */
router.get('/tie-vs-actual', async (req, res, next) => {
  try {
    const { department, section, month } = req.query;
    const pool = await getPool();
    const request = pool.request();
    const where = buildFilters(req.query, request);

    // Month filter on AttendanceDate
    let monthFilter = '';
    if (month) {
      request.input('month', sql.NVarChar, month);
      monthFilter = `AND FORMAT(AttendanceDate, 'yyyy-MM') = @month`;
    }

    // Count present employees per day (Status = 'P' is a common convention;
    // adjust if your column/value differs — e.g. Attendance_Status = 'Present')
    const result = await request.query(`
      SELECT
        DAY(AttendanceDate)                           AS day,
        FORMAT(AttendanceDate, 'dd-MMM')              AS name,
        COUNT(DISTINCT EmployeeCode)                  AS actual
      FROM AttendanceDataLinked WITH (NOLOCK)
      WHERE ${where}
        AND (Status = 'P' OR Attendance_Status = 'Present')
        ${monthFilter}
      GROUP BY AttendanceDate
      ORDER BY AttendanceDate
    `);

    // Get required from JSON
    const manpower = readManpower();
    const matched = manpower.find(
      m => (!department || department === 'All Departments' || m.department === department)
        && (!section || section === 'All Sections' || m.section === section)
        && (!month || m.month === month)
    );
    const required = matched
      ? (Number(matched.l1) + Number(matched.l2) + Number(matched.l3) + Number(matched.l4))
      : null;

    const data = result.recordset.map(row => ({
      name: row.name,
      actual: row.actual,
      required,
    }));

    res.json(data);
  } catch (err) {
    next(err);
  }
});

// ─── 2. Skill Level Availability ────────────────────────────────────────────
/**
 * GET /api/analytics/skill-level
 * Returns actual vs required employees per skill level.
 * Assumes column: Skill_Level (values: L1 / L2 / L3 / L4 or 1/2/3/4)
 */
router.get('/skill-level', async (req, res, next) => {
  try {
    const { department, section, month } = req.query;
    const pool = await getPool();
    const request = pool.request();
    const where = buildFilters(req.query, request);

    let monthFilter = '';
    if (month) {
      request.input('month', sql.NVarChar, month);
      monthFilter = `AND FORMAT(AttendanceDate, 'yyyy-MM') = @month`;
    }

    const result = await request.query(`
      SELECT
        Skill_Level                       AS level,
        COUNT(DISTINCT EmployeeCode)      AS actual
      FROM AttendanceDataLinked WITH (NOLOCK)
      WHERE ${where}
        ${monthFilter}
        AND Skill_Level IS NOT NULL
      GROUP BY Skill_Level
      ORDER BY Skill_Level
    `);

    // Normalise levels to L1/L2/L3/L4
    const levelMap = {};
    result.recordset.forEach(row => {
      // Support both "1","2"... and "L1","L2"... conventions
      const raw = String(row.level).toUpperCase().replace('L', '');
      const key = `L${raw}`;
      levelMap[key] = (levelMap[key] || 0) + row.actual;
    });

    // Get required from JSON
    const manpower = readManpower();
    const matched = manpower.find(
      m => (!department || department === 'All Departments' || m.department === department)
        && (!section || section === 'All Sections' || m.section === section)
        && (!month || m.month === month)
    );

    const levels = ['L1', 'L2', 'L3', 'L4'];
    const data = levels.map(lvl => ({
      name: lvl,
      actual:   levelMap[lvl]   || 0,
      required: matched ? (Number(matched[lvl.toLowerCase()]) || 0) : 0,
    }));

    res.json(data);
  } catch (err) {
    next(err);
  }
});

// ─── 3. Absenteeism ──────────────────────────────────────────────────────────
/**
 * GET /api/analytics/absenteeism
 * Returns daily absenteeism % = (absent / total_expected) * 100
 */
router.get('/absenteeism', async (req, res, next) => {
  try {
    const { month } = req.query;
    const pool = await getPool();
    const request = pool.request();
    const where = buildFilters(req.query, request);

    let monthFilter = '';
    if (month) {
      request.input('month', sql.NVarChar, month);
      monthFilter = `AND FORMAT(AttendanceDate, 'yyyy-MM') = @month`;
    }

    const result = await request.query(`
      SELECT
        FORMAT(AttendanceDate, 'dd-MMM')       AS name,
        COUNT(EmployeeCode)                    AS total,
        SUM(CASE
              WHEN Status = 'A'
                OR Attendance_Status = 'Absent' THEN 1
              ELSE 0
            END)                               AS absent
      FROM AttendanceDataLinked WITH (NOLOCK)
      WHERE ${where}
        ${monthFilter}
      GROUP BY AttendanceDate
      ORDER BY AttendanceDate
    `);

    const data = result.recordset.map(row => ({
      name:   row.name,
      absent: row.total > 0
        ? parseFloat(((row.absent / row.total) * 100).toFixed(2))
        : 0,
    }));

    res.json(data);
  } catch (err) {
    next(err);
  }
});

// ─── 4. Attrition Trend ──────────────────────────────────────────────────────
/**
 * GET /api/analytics/attrition
 * Returns monthly count of employees who left (ExitDate IS NOT NULL)
 * from EmployeeMasterDemo. Target is fixed at 20 (adjust as needed).
 */
router.get('/attrition', async (req, res, next) => {
  try {
    const { department, section } = req.query;
    const pool = await getPool();
    const request = pool.request();

    let where = `ExitDate IS NOT NULL AND branchcode = 'P004' AND DirectIndirect = 'Direct'`;

    if (department && department !== 'All Departments') {
      request.input('department', sql.NVarChar, department);
      where += ` AND department = @department`;
    }
    if (section && section !== 'All Sections') {
      request.input('section', sql.NVarChar, section);
      where += ` AND Division_Name = @section`;
    }

    const result = await request.query(`
      SELECT
        FORMAT(ExitDate, 'MMM-yy')   AS name,
        ExitDate,
        COUNT(EmployeeCode)           AS attrition
      FROM EmployeeMasterDemo WITH (NOLOCK)
      WHERE ${where}
      GROUP BY FORMAT(ExitDate, 'MMM-yy'), YEAR(ExitDate), MONTH(ExitDate)
      ORDER BY YEAR(ExitDate), MONTH(ExitDate)
    `);

    const data = result.recordset.map(row => ({
      name:      row.name,
      attrition: row.attrition,
      target:    20,   // configurable target line
    }));

    res.json(data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
