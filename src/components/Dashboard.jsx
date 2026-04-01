import { useEffect, useMemo, useState } from 'react'
import { initialTransactions } from '../data/data.js'
import { normalizeRole } from '../utils/role.js'
import {
  filterTransactionsByPeriod,
  getLocalDateString,
  getTransactionsUpToToday,
} from '../utils/date.js'
import { validateTransactionForm } from '../utils/validateTransactionForm.js'
import RoleToggle from './RoleToggle.jsx'
import Cards from './Cards.jsx'
import Charts from './Charts.jsx'
import TransactionsTable from './TransactionsTable.jsx'
import Insights from './Insights.jsx'

function nextId(list) {
  return list.length ? Math.max(...list.map((t) => t.id)) + 1 : 1
}

export default function Dashboard({ role: roleProp, onRoleChange }) {
  const role = normalizeRole(roleProp)
  const [transactions, setTransactions] = useState(() => [...initialTransactions])
  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(() => ({
    date: getLocalDateString(),
    amount: '',
    category: '',
    type: 'expense',
  }))
  const [formDirty, setFormDirty] = useState(false)
  /** Bumps when the local calendar day may have changed (midnight rollover, tab focus). */
  const [todayKey, setTodayKey] = useState(() => getLocalDateString())
  const [periodFilter, setPeriodFilter] = useState('all')

  const isAdmin = role === 'admin'

  useEffect(() => {
    const syncToday = () => setTodayKey(getLocalDateString())
    const id = setInterval(syncToday, 60_000)
    const onVis = () => {
      if (document.visibilityState === 'visible') syncToday()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  const transactionsUpToToday = useMemo(
    () => getTransactionsUpToToday(transactions),
    [transactions, todayKey],
  )

  const visibleTransactions = useMemo(
    () => filterTransactionsByPeriod(transactionsUpToToday, periodFilter),
    [transactionsUpToToday, periodFilter, todayKey],
  )

  const formError = useMemo(() => validateTransactionForm(form), [form, todayKey])
  const canSaveForm = formError === null

  useEffect(() => {
    if (!isAdmin) {
      setShowAdd(false)
      setEditingId(null)
    }
  }, [isAdmin])

  function openAdd() {
    if (!isAdmin) return
    setEditingId(null)
    setFormDirty(false)
    setForm({
      date: getLocalDateString(),
      amount: '',
      category: '',
      type: 'expense',
    })
    setShowAdd(true)
  }

  function handleAddSubmit(e) {
    e.preventDefault()
    if (!isAdmin) return
    if (!canSaveForm) {
      setFormDirty(true)
      return
    }
    const amount = Number(form.amount)
    if (Number.isNaN(amount) || amount <= 0) return
    setTransactions((prev) => [
      ...prev,
      {
        id: nextId(prev),
        date: form.date,
        amount,
        category: form.category.trim(),
        type: form.type,
      },
    ])
    setShowAdd(false)
    setFormDirty(false)
    setForm((f) => ({ ...f, amount: '', category: '' }))
  }

  function openEdit(id) {
    if (!isAdmin) return
    const t = transactions.find((x) => x.id === id)
    if (!t) return
    setShowAdd(false)
    setFormDirty(false)
    setEditingId(id)
    setForm({
      date: t.date,
      amount: String(t.amount),
      category: t.category,
      type: t.type,
    })
  }

  function handleEditSubmit(e) {
    e.preventDefault()
    if (!isAdmin || editingId == null) return
    if (!canSaveForm) {
      setFormDirty(true)
      return
    }
    const amount = Number(form.amount)
    if (Number.isNaN(amount) || amount <= 0) return
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === editingId
          ? {
              ...t,
              date: form.date,
              amount,
              category: form.category.trim(),
              type: form.type,
            }
          : t,
      ),
    )
    setEditingId(null)
    setFormDirty(false)
  }

  function updateForm(patch) {
    setFormDirty(true)
    setForm((f) => ({ ...f, ...patch }))
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Finance Dashboard
          </h1>
          <p className="mt-2 text-slate-600">
            Balances and charts include transactions through today ({todayKey}) — future-dated rows
            appear automatically when their date arrives.
          </p>
        </header>

        <section className="mb-8">
          <RoleToggle role={role} onChange={onRoleChange} />
        </section>

        <section className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <label htmlFor="period-filter" className="text-sm font-medium text-slate-700">
            Period
          </label>
          <select
            id="period-filter"
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            className="w-full max-w-xs rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm outline-none ring-blue-500 focus:ring-2 sm:ml-auto"
          >
            <option value="all">All time</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>
        </section>

        <section className="mb-8 space-y-6">
          <h2 className="sr-only">Summary</h2>
          <Cards
            transactions={visibleTransactions}
            storedCount={transactions.length}
            upToTodayCount={transactionsUpToToday.length}
            periodFilter={periodFilter}
          />
        </section>

        <section className="mb-8 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Charts</h2>
          <Charts
            transactions={visibleTransactions}
            storedCount={transactions.length}
            upToTodayCount={transactionsUpToToday.length}
            periodFilter={periodFilter}
          />
        </section>

        <section className="mb-8">
          <TransactionsTable
            transactions={visibleTransactions}
            storedCount={transactions.length}
            upToTodayCount={transactionsUpToToday.length}
            periodFilter={periodFilter}
            isAdmin={isAdmin}
            onAddClick={openAdd}
            onEditClick={(id) => openEdit(id)}
          />
        </section>

        <section>
          <Insights
            transactions={visibleTransactions}
            storedCount={transactions.length}
            upToTodayCount={transactionsUpToToday.length}
            periodFilter={periodFilter}
          />
        </section>
      </div>

      {showAdd && isAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 id="add-title" className="text-lg font-semibold text-slate-900">
              Add transaction
            </h3>
            <form onSubmit={handleAddSubmit} className="mt-4 space-y-4" noValidate>
              <div>
                <label htmlFor="tx-date" className="block text-sm font-medium text-slate-700">
                  Date
                </label>
                <input
                  id="tx-date"
                  type="date"
                  max={todayKey}
                  value={form.date}
                  onChange={(e) => updateForm({ date: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="tx-amount" className="block text-sm font-medium text-slate-700">
                  Amount (positive number)
                </label>
                <input
                  id="tx-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0"
                  value={form.amount}
                  onChange={(e) => updateForm({ amount: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="tx-cat" className="block text-sm font-medium text-slate-700">
                  Category
                </label>
                <input
                  id="tx-cat"
                  type="text"
                  placeholder="e.g. Food"
                  value={form.category}
                  onChange={(e) => updateForm({ category: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <span className="block text-sm font-medium text-slate-700">Type</span>
                <div className="mt-2 flex gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="type"
                      checked={form.type === 'income'}
                      onChange={() => updateForm({ type: 'income' })}
                    />
                    <span className="text-emerald-600">Income</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="type"
                      checked={form.type === 'expense'}
                      onChange={() => updateForm({ type: 'expense' })}
                    />
                    <span className="text-red-600">Expense</span>
                  </label>
                </div>
              </div>
              {formDirty && !canSaveForm && (
                <p className="text-sm text-red-600" role="alert">
                  {formError}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAdd(false)
                    setFormDirty(false)
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!canSaveForm}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingId != null && isAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 id="edit-title" className="text-lg font-semibold text-slate-900">
              Edit transaction
            </h3>
            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4" noValidate>
              <div>
                <label htmlFor="edit-date" className="block text-sm font-medium text-slate-700">
                  Date
                </label>
                <input
                  id="edit-date"
                  type="date"
                  max={todayKey}
                  value={form.date}
                  onChange={(e) => updateForm({ date: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="edit-amount" className="block text-sm font-medium text-slate-700">
                  Amount (positive number)
                </label>
                <input
                  id="edit-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={form.amount}
                  onChange={(e) => updateForm({ amount: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="edit-cat" className="block text-sm font-medium text-slate-700">
                  Category
                </label>
                <input
                  id="edit-cat"
                  type="text"
                  value={form.category}
                  onChange={(e) => updateForm({ category: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <span className="block text-sm font-medium text-slate-700">Type</span>
                <div className="mt-2 flex gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="edit-type"
                      checked={form.type === 'income'}
                      onChange={() => updateForm({ type: 'income' })}
                    />
                    <span className="text-emerald-600">Income</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="edit-type"
                      checked={form.type === 'expense'}
                      onChange={() => updateForm({ type: 'expense' })}
                    />
                    <span className="text-red-600">Expense</span>
                  </label>
                </div>
              </div>
              {formDirty && !canSaveForm && (
                <p className="text-sm text-red-600" role="alert">
                  {formError}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setFormDirty(false)
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!canSaveForm}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
