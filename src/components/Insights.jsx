import { useMemo } from 'react'
import {
  highestSpendingCategory,
  monthlyExpenseComparison,
} from '../utils/finance.js'
import { formatInr } from '../utils/formatCurrency.js'

export default function Insights({
  transactions,
  storedCount = 0,
  upToTodayCount = 0,
  periodFilter = 'all',
}) {
  const top = useMemo(() => highestSpendingCategory(transactions), [transactions])
  const month = useMemo(
    () => monthlyExpenseComparison(transactions, '04', '03'),
    [transactions],
  )

  if (transactions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-8 text-center shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Insights</h3>
        <p className="mt-2 text-sm text-slate-600">
          {upToTodayCount > 0 && periodFilter !== 'all'
            ? 'No transactions in this period. Switch to All time or pick a wider range.'
            : storedCount > 0
              ? 'Insights will populate when saved transactions reach today’s date or earlier.'
              : 'Add transactions to see spending insights and monthly comparisons.'}
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md">
      <h3 className="mb-4 text-lg font-semibold text-slate-900">Insights</h3>
      <ul className="space-y-4 text-sm text-slate-700">
        <li className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-2">
          <span className="font-medium text-slate-900">Highest spending category</span>
          <span className="text-slate-600">
            {top ? (
              <>
                <strong className="text-slate-900">{top.category}</strong>
                {' — '}
                {formatInr(top.amount)} total
              </>
            ) : (
              'No expense data yet — add expenses to compare categories.'
            )}
          </span>
        </li>
        <li className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-2">
          <span className="font-medium text-slate-900">Monthly comparison (dummy)</span>
          <span className="text-slate-600">
            This month (April) expenses: <strong>{formatInr(month.current)}</strong>
            {' · '}
            Last month (March) in data: <strong>{formatInr(month.previous)}</strong>
            {month.previous > 0 || month.current > 0 ? (
              <>
                {' · '}
                {month.delta >= 0 ? 'Up' : 'Down'}{' '}
                <strong>{Math.abs(month.pct)}%</strong> vs March
              </>
            ) : null}
          </span>
        </li>
      </ul>
    </div>
  )
}
