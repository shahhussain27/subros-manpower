// Centralized API service — all calls go through Vite proxy → Express:5000

const BASE = '/api';

async function apiFetch(url, options = {}) {
  const res = await fetch(`${BASE}${url}`, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// ── Employees ────────────────────────────────────────────────────────────────
export function getEmployees(filters = {}) {
  const params = buildParams(filters);
  return apiFetch(`/employees?${params}`);
}

// ── Filters ──────────────────────────────────────────────────────────────────
export function getDivisions(department) {
  const params = department ? `?department=${encodeURIComponent(department)}` : '';
  return apiFetch(`/filters/divisions${params}`);
}

// ── Manpower Requirements ────────────────────────────────────────────────────
export function getManpower(filters = {}) {
  const params = buildParams(filters);
  return apiFetch(`/manpower?${params}`);
}

export function saveManpower(data) {
  return apiFetch('/manpower', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

// ── Analytics ────────────────────────────────────────────────────────────────
export function getTieVsActual(filters = {}) {
  return apiFetch(`/analytics/tie-vs-actual?${buildParams(filters)}`);
}

export function getSkillLevel(filters = {}) {
  return apiFetch(`/analytics/skill-level?${buildParams(filters)}`);
}

export function getAbsenteeism(filters = {}) {
  return apiFetch(`/analytics/absenteeism?${buildParams(filters)}`);
}

export function getAttrition(filters = {}) {
  return apiFetch(`/analytics/attrition?${buildParams(filters)}`);
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function buildParams(filters) {
  const params = new URLSearchParams();
  if (filters.department && filters.department !== 'All Departments') {
    params.set('department', filters.department);
  }
  if (filters.section && filters.section !== 'All Sections') {
    params.set('section', filters.section);
  }
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate)   params.set('endDate',   filters.endDate);
  if (filters.month)     params.set('month',      filters.month);
  return params.toString();
}
