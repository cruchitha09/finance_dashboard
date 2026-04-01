/** Mock transactions — may include future yyyy-mm-dd rows; the UI shows only up to today (see src/utils/date.js). */
export const initialTransactions = [
  { id: 1, date: '2026-03-21', amount: 2000, category: 'Food', type: 'expense' },
  { id: 2, date: '2026-03-22', amount: 5000, category: 'Salary', type: 'income' },
  { id: 3, date: '2026-03-23', amount: 800, category: 'Transport', type: 'expense' },
  { id: 4, date: '2026-03-24', amount: 1200, category: 'Food', type: 'expense' },
  { id: 5, date: '2026-03-25', amount: 300, category: 'Entertainment', type: 'expense' },
  { id: 6, date: '2026-03-26', amount: 1500, category: 'Utilities', type: 'expense' },
  { id: 7, date: '2026-03-27', amount: 5000, category: 'Salary', type: 'income' },
  { id: 8, date: '2026-03-28', amount: 450, category: 'Food', type: 'expense' },
  { id: 9, date: '2026-03-29', amount: 200, category: 'Health', type: 'expense' },
  { id: 10, date: '2026-03-30', amount: 120, category: 'Entertainment', type: 'expense' },
  { id: 11, date: '2026-03-31', amount: 2500, category: 'Rent', type: 'expense' },
  { id: 12, date: '2026-04-01', amount: 600, category: 'Shopping', type: 'expense' },
  { id: 13, date: '2026-04-02', amount: 150, category: 'Coffee', type: 'expense' },
]
