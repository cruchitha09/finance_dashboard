import { useMemo } from 'react'
import { getFinancialTotals } from '../utils/finance.js'
import { formatInr } from '../utils/formatCurrency.js'

export default function Cards({
  transactions,
  storedCount = 0,
  upToTodayCount = 0,
  periodFilter = 'all',
}) {
  const { totalBalance, totalIncome, totalExpense } = useMemo(
    () => getFinancialTotals(transactions),
    [transactions],
  )

  const isEmpty = transactions.length === 0
  const incomeOnly = !isEmpty && totalIncome > 0 && totalExpense === 0
  const expenseOnly = !isEmpty && totalExpense > 0 && totalIncome === 0
  const allFutureDated = isEmpty && storedCount > 0 && upToTodayCount === 0
  const periodOnlyEmpty = isEmpty && upToTodayCount > 0 && periodFilter !== 'all'

  if (periodOnlyEmpty) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-10 text-center shadow-sm">
        <p className="text-base font-medium text-slate-800">No transactions in this period</p>
        <p className="mt-2 text-sm text-slate-600">
          Try <strong>All time</strong> or a longer window — older rows are outside the selected
          range.
        </p>
      </div>
    )
  }

  if (allFutureDated) {
    return (
      <div className="rounded-xl border border-dashed border-amber-200 bg-amber-50/80 p-10 text-center shadow-sm">
        <p className="text-base font-medium text-slate-800">Nothing to show for today yet</p>
        <p className="mt-2 text-sm text-slate-600">
          You have {storedCount} saved transaction{storedCount === 1 ? '' : 's'} dated after today —
          they will appear here automatically when those dates arrive.
        </p>
      </div>
    )
  }

  if (isEmpty) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-10 text-center shadow-sm">
        <p className="text-base font-medium text-slate-800">No transactions yet</p>
        <p className="mt-2 text-sm text-slate-600">
          Add a transaction in <strong>Admin</strong> mode to see balances and charts update
          live.
        </p>
      </div>
    )
  }

  const items = [
    { label: 'Total Balance', value: totalBalance, accent: 'text-slate-900' },
    { label: 'Total Income', value: totalIncome, accent: 'text-emerald-600' },
    { label: 'Total Expense', value: totalExpense, accent: 'text-red-600' },
  ]

  return (
    <div className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-3">
        {items.map(({ label, value, accent }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <p className={`mt-2 text-2xl font-semibold tracking-tight ${accent}`}>
              {formatInr(value)}
            </p>
          </div>
        ))}
      </div>
      {incomeOnly && (
        <p className="text-sm text-slate-600">
          <span className="font-medium text-slate-800">Note:</span> No expenses recorded — spending
          charts will be empty until you add an expense.
        </p>
      )}
      {expenseOnly && (
        <p className="text-sm text-slate-600">
          <span className="font-medium text-slate-800">Note:</span> No income recorded — balance
          reflects expenses only.
        </p>
      )}
    </div>
  )
}
