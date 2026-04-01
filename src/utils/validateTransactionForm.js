import { getLocalDateString, isTransactionDateAllowed } from './date.js'

/** Returns `null` if valid, or a short user-facing error string. */
export function validateTransactionForm(form) {
  if (!form.date) return 'Please select a date.'
  if (!isTransactionDateAllowed(form.date)) {
    return `Date cannot be after today (${getLocalDateString()}).`
  }

  const raw = form.amount
  if (raw === '' || raw == null || String(raw).trim() === '') {
    return 'Amount is required.'
  }
  const amt = Number(raw)
  if (Number.isNaN(amt)) return 'Enter a valid number for amount.'
  if (amt <= 0) return 'Amount must be greater than zero.'

  if (!form.category?.trim()) return 'Category is required.'

  return null
}

export function isTransactionFormValid(form) {
  return validateTransactionForm(form) === null
}
