import { useMemo, useState } from 'react'
import { formatInr } from '../utils/formatCurrency.js'

function sortRows(rows, sortKey, direction) {
  const next = [...rows]
  next.sort((a, b) => {
    if (sortKey === 'date') {
      const cmp = a.date.localeCompare(b.date)
      return direction === 'asc' ? cmp : -cmp
    }
    const cmp = a.amount - b.amount
    return direction === 'asc' ? cmp : -cmp
  })
  return next
}

export default function TransactionsTable({
  transactions,
  storedCount = 0,
  upToTodayCount = 0,
  periodFilter = 'all',
  isAdmin = false,
  onAddClick,
  onEditClick,
}) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [sortKey, setSortKey] = useState('date')
  const [sortDir, setSortDir] = useState('desc')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return transactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false
      if (!q) return true
      return (
        t.date.includes(q) ||
        t.category.toLowerCase().includes(q) ||
        String(t.amount).includes(q)
      )
    })
  }, [transactions, search, typeFilter])

  const sorted = useMemo(
    () => sortRows(filtered, sortKey, sortDir),
    [filtered, sortKey, sortDir],
  )

  const colCount = isAdmin ? 5 : 4

  const emptyMessage =
    transactions.length === 0
      ? upToTodayCount > 0 && periodFilter !== 'all'
        ? 'No transactions in this period. Try All time or a wider range.'
        : storedCount > 0 && upToTodayCount === 0
          ? 'No transactions visible for today — future-dated saved rows will appear here when their date arrives.'
          : 'No transactions yet. Switch to Admin and use Add Transaction to get started.'
      : 'No transactions match your filters.'

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md">
      <div className="mb-4 text-lg font-semibold text-slate-900">Transactions</div>

      {isAdmin && (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => onAddClick?.()}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Add Transaction
          </button>
        </div>
      )}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full flex-wrap items-center gap-3">
          <input
            type="search"
            placeholder="Search date, category, amount…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-[200px] flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2 sm:max-w-xs"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
          >
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="sort-by" className="text-sm text-slate-600">
            Sort
          </label>
          <select
            id="sort-by"
            value={`${sortKey}-${sortDir}`}
            onChange={(e) => {
              const [k, d] = e.target.value.split('-')
              setSortKey(k)
              setSortDir(d)
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
          >
            <option value="date-desc">Date (newest first)</option>
            <option value="date-asc">Date (oldest first)</option>
            <option value="amount-desc">Amount (high → low)</option>
            <option value="amount-asc">Amount (low → high)</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-100">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Type</th>
              {isAdmin && (
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={colCount} className="px-4 py-10 text-center text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sorted.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 text-slate-800">{t.date}</td>
                  <td
                    className={`px-4 py-3 font-medium ${
                      t.type === 'income' ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '−'}
                    {formatInr(t.amount)}
                  </td>
                  <td className="px-4 py-3 text-slate-800">{t.category}</td>
                  <td className="px-4 py-3 capitalize text-slate-700">{t.type}</td>
                  {isAdmin && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onEditClick?.(t.id)}
                        className="rounded px-2 py-1 text-xs font-medium text-slate-600 underline decoration-slate-300 underline-offset-2 hover:bg-slate-100 hover:text-blue-700"
                      >
                        Edit
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
