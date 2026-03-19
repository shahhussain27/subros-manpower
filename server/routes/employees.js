'use strict';

const express = require('express');
const router  = express.Router();
const { getPool, sql } = require('../db');

/**
 * GET /api/employees
 * Returns total count of active Direct employees at branch P004.
 * Optional query params: department, section, startDate, endDate
 */
router.get('/', async (req, res, next) => {
  try {
    const { department, section, startDate, endDate } = req.query;
    const pool = await getPool();
    const request = pool.request();

    // Base filter always applied
    let whereClause = `branchcode = 'P004' AND DirectIndirect = 'Direct'`;

    if (department && department !== 'All Departments') {
      request.input('department', sql.NVarChar, department);
      whereClause += ` AND department = @department`;
    }

    if (section && section !== 'All Sections') {
      request.input('section', sql.NVarChar, section);
      whereClause += ` AND Division_Name = @section`;
    }

    if (startDate) {
      request.input('startDate', sql.Date, startDate);
      whereClause += ` AND AttendanceDate >= @startDate`;
    }

    if (endDate) {
      request.input('endDate', sql.Date, endDate);
      whereClause += ` AND AttendanceDate <= @endDate`;
    }

    const result = await request.query(`
      SELECT COUNT(DISTINCT EmployeeCode) AS total
      FROM AttendanceDataLinked WITH (NOLOCK)
      WHERE ${whereClause}
    `);

    res.json({ total: result.recordset[0].total });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
