/**
 * Unified response parsers matching exact backend shapes.
 *
 * Backend response patterns:
 * - shorRes   → { message, data: payload }
 * - paginated → { message, data: { data:[...], pagination:{} } }   (students, classes, parents, exams, memorize, subcis, payment, memorization)
 * - teachers  → { message, pagination: { data:[...], total, ... } }  (teachers only)
 * - halaqas   → { message, halaqa:[...], pagination:{} }
 * - schedules → { message, schedules:[...], pagination:{} }
 * - users     → { message, users:[...], number, activeCount, suspendCount }
 */

export const parseList = (res) => {
  if (!res) return [];
  // teachers: { pagination: { data: [...] } }
  if (res.pagination?.data && Array.isArray(res.pagination.data)) return res.pagination.data;
  // halaqas: { halaqa: [...] }
  if (Array.isArray(res.halaqa)) return res.halaqa;
  // schedules: { schedules: [...] }
  if (Array.isArray(res.schedules)) return res.schedules;
  // users: { users: [...] }
  if (Array.isArray(res.users)) return res.users;
  // standard paginated: { data: { data: [...] } }
  if (res.data?.data && Array.isArray(res.data.data)) return res.data.data;
  // simple: { data: [...] }
  if (Array.isArray(res.data)) return res.data;
  // direct array
  if (Array.isArray(res)) return res;
  return [];
};

export const parseOne = (res) => {
  if (!res) return null;
  if (res.data && !Array.isArray(res.data)) return res.data;
  return res;
};
