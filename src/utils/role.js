/** Keep role strictly 'viewer' | 'admin' so UI checks stay reliable. */
export function normalizeRole(value) {
  if (value == null) return 'viewer'
  const s = String(value).toLowerCase().trim()
  return s === 'admin' ? 'admin' : 'viewer'
}
