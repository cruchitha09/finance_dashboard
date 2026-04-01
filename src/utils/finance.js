/**
 * Financial aggregates from a transactions list.
 * All amounts come from transaction rows — nothing hardcoded.
 */

export function sumAmountsByType(transactions, type) {
  return transactions
    .filter((t) => t.type === type)
    .reduce((sum, t) => sum + t.amount, 0)
}

export function getFinancialTotals(transactions) {
  const totalIncome = sumAmountsByType(transactions, 'income')
  const totalExpense = sumAmountsByType(transactions, 'expense')
  return {
    totalIncome,
    totalExpense,
    totalBalance: totalIncome - totalExpense,
  }
}

/** Expense totals grouped by category (for insights / charts). */
export function sumExpensesByCategory(transactions) {
  return transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] ?? 0) + t.amount
      return acc
    }, {})
}

export function highestSpendingCategory(transactions) {
  const byCat = sumExpensesByCategory(transactions)
  const entries = Object.entries(byCat)
  if (entries.length === 0) return null
  return entries.slice(1).reduce(
    (best, [category, amount]) =>
      amount > best.amount ? { category, amount } : best,
    { category: entries[0][0], amount: entries[0][1] },
  )
}

/** Sum expenses whose date is in month `mm` (e.g. "04", "03"). */
export function sumExpensesInMonth(transactions, monthMM) {
  return transactions
    .filter((t) => t.type === 'expense' && t.date.slice(5, 7) === monthMM)
    .reduce((sum, t) => sum + t.amount, 0)
}

export function monthlyExpenseComparison(transactions, currentMM, previousMM) {
  const current = sumExpensesInMonth(transactions, currentMM)
  const previous = sumExpensesInMonth(transactions, previousMM)
  const delta = current - previous
  const pct =
    previous === 0 ? (current > 0 ? 100 : 0) : Math.round((delta / previous) * 100)
  return { current, previous, delta, pct }
}

/** Net cash flow per calendar date (income positive, expense negative). */
export function buildNetFlowByDate(transactions) {
  const byDate = transactions.reduce((acc, t) => {
    const signed = t.type === 'income' ? t.amount : -t.amount
    acc[t.date] = (acc[t.date] ?? 0) + signed
    return acc
  }, {})
  return Object.keys(byDate)
    .sort()
    .map((date) => ({ date, amount: byDate[date] }))
}

/** Pie chart rows: expense totals per category. */
export function buildExpensePieData(transactions) {
  const map = sumExpensesByCategory(transactions)
  return Object.entries(map).map(([name, value]) => ({ name, value }))
}
