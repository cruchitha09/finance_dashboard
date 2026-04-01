/**
 * Local calendar date helpers (no hardcoded dates).
 * Compare yyyy-mm-dd strings lexicographically — same as chronological order.
 */

/** Today’s date in local timezone as yyyy-mm-dd. */
export function getLocalDateString(d = new Date()) {
  const x =
    d instanceof Date && !Number.isNaN(d.getTime()) ? d : new Date()
  const y = x.getFullYear()
  const m = String(x.getMonth() + 1).padStart(2, '0')
  const day = String(x.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * Parse an ISO date string (yyyy-mm-dd) to a local calendar Date at 00:00:00.
 * Returns null if missing, malformed, or invalid calendar day.
 */
export function parseIsoDateOnly(isoString) {
  if (!isoString || typeof isoString !== 'string') return null
  const t = isoString.trim()
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t)
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2]) - 1
  const day = Number(m[3])
  const dt = new Date(y, mo, day)
  if (Number.isNaN(dt.getTime())) return null
  if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== day) return null
  return dt
}

/** Normalize a transaction date string to yyyy-mm-dd for comparison, or null if invalid. */
export function getTransactionDateKey(isoString) {
  const d = parseIsoDateOnly(isoString)
  if (!d) return null
  return getLocalDateString(d)
}

/**
 * Transactions on or before “today” (local date). Invalid dates are excluded.
 * @param {Array<{ date: string }>} transactions
 * @param {Date} [referenceDate=new Date()] — useful for tests
 */
export function getTransactionsUpToToday(transactions, referenceDate = new Date()) {
  const todayKey = getLocalDateString(referenceDate)
  return transactions.filter((t) => {
    const key = getTransactionDateKey(t.date)
    if (!key) return false
    return key <= todayKey
  })
}

/** Form validation: date must be a real calendar day and not after today (local). */
export function isTransactionDateAllowed(isoDate) {
  const key = getTransactionDateKey(isoDate)
  if (!key) return false
  return key <= getLocalDateString()
}

/** @typedef {'all' | '7d' | '30d'} PeriodFilter */

/**
 * Filter by rolling window ending today (local). Assumes inputs are already ≤ today.
 * - `7d`: today and the previous 6 calendar days (7 days inclusive)
 * - `30d`: today and the previous 29 calendar days (30 days inclusive)
 */
export function filterTransactionsByPeriod(transactions, period, referenceDate = new Date()) {
  if (period === 'all') return transactions
  const todayKey = getLocalDateString(referenceDate)
  const daysBack = period === '7d' ? 6 : period === '30d' ? 29 : 0
  const startDt = parseIsoDateOnly(todayKey)
  if (!startDt) return transactions
  startDt.setDate(startDt.getDate() - daysBack)
  const startKey = getLocalDateString(startDt)
  return transactions.filter((t) => {
    const k = getTransactionDateKey(t.date)
    if (!k) return false
    return k >= startKey && k <= todayKey
  })
}
