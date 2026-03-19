'use strict';

const express = require('express');
const router  = express.Router();
const { getPool, sql } = require('../db');

/**
 * GET /api/filters/divisions?department=HVAC
 * Returns merged unique Division_Name values from both tables for the given department.
 * Results are deduped and sorted.
 */
router.get('/divisions', async (req, res, next) => {
  try {
    const { department } = req.query;
    const pool = await getPool();
    const request = pool.request();

    let deptFilter = '';
    if (department && department !== 'All Departments') {
      request.input('department', sql.NVarChar, department);
      deptFilter = `WHERE department = @department`;
    }

    // UNION deduplicates automatically
    const result = await request.query(`
      SELECT DISTINCT Division_Name
      FROM (
        SELECT Division_Name FROM AttendanceDataLinked WITH (NOLOCK)
        ${deptFilter}
        UNION
        SELECT Division_Name FROM EmployeeMasterDemo WITH (NOLOCK)
        ${deptFilter}
      ) AS merged
      WHERE Division_Name IS NOT NULL AND LTRIM(RTRIM(Division_Name)) <> ''
      ORDER BY Division_Name
    `);

    const divisions = result.recordset.map(r => r.Division_Name);
    res.json({ divisions });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
