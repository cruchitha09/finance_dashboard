import { useMemo } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { buildExpensePieData, buildNetFlowByDate } from '../utils/finance.js'
import { formatInr } from '../utils/formatCurrency.js'

const PIE_COLORS = [
  '#0d9488',
  '#6366f1',
  '#f59e0b',
  '#ec4899',
  '#64748b',
  '#22c55e',
  '#ef4444',
]

function ChartEmpty({ title, children }) {
  return (
    <div className="flex h-72 w-full min-w-0 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">
      <p className="text-sm font-medium text-slate-700">{title}</p>
      <p className="mt-2 max-w-xs text-sm text-slate-500">{children}</p>
    </div>
  )
}

export default function Charts({
  transactions,
  storedCount = 0,
  upToTodayCount = 0,
  periodFilter = 'all',
}) {
  const lineData = useMemo(() => buildNetFlowByDate(transactions), [transactions])
  const pieData = useMemo(() => buildExpensePieData(transactions), [transactions])

  const noTx = transactions.length === 0
  const noLineData = lineData.length === 0
  const noPieData = pieData.length === 0
  const futureOnly = noTx && storedCount > 0 && upToTodayCount === 0
  const periodOnlyEmpty = noTx && upToTodayCount > 0 && periodFilter !== 'all'
  const futureHint =
    'Charts include only transactions through today. Future-dated entries will show when those days arrive.'
  const periodHint =
    'No data in this period — choose All time or a wider range to see older activity.'

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md">
        <h3 className="mb-4 text-lg font-semibold text-slate-900">
          Net flow by day
        </h3>
        {noTx || noLineData ? (
          <ChartEmpty title="Nothing to plot yet">
            {periodOnlyEmpty
              ? periodHint
              : futureOnly
                ? futureHint
                : noTx
                  ? 'Add transactions to see daily net flow (income minus expenses).'
                  : 'No dated activity to display.'}
          </ChartEmpty>
        ) : (
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                  }}
                  formatter={(value) => formatInr(value)}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#0f766e"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  name="Net"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md">
        <h3 className="mb-4 text-lg font-semibold text-slate-900">
          Spending by category
        </h3>
        {noTx || noPieData ? (
          <ChartEmpty title="No spending to show">
            {periodOnlyEmpty
              ? periodHint
              : futureOnly
                ? futureHint
                : noTx
                  ? 'Add expense transactions to see a category breakdown.'
                  : 'No expenses yet — only income is recorded, or amounts are all zero.'}
          </ChartEmpty>
        ) : (
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {pieData.map((entry, i) => (
                    <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatInr(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}
