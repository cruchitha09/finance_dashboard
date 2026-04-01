import { normalizeRole } from '../utils/role.js'

export default function RoleToggle({ role, onChange }) {
  const current = normalizeRole(role)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-slate-600">Role</span>
        <div
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-1 shadow-sm"
          role="group"
          aria-label="Choose role"
        >
          {['viewer', 'admin'].map((r) => {
            const active = current === r
            return (
              <button
                key={r}
                type="button"
                onClick={() => onChange(normalizeRole(r))}
                aria-pressed={active}
                className={`rounded-md px-5 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-600 ring-offset-2'
                    : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                }`}
              >
                {r === 'viewer' ? 'Viewer' : 'Admin'}
              </button>
            )
          })}
        </div>
      </div>
      <p
        className={`text-sm font-medium ${
          current === 'admin' ? 'text-blue-700' : 'text-slate-600'
        }`}
        role="status"
      >
        {current === 'admin'
          ? 'Admin mode: Add Transaction and row Edit are available.'
          : 'Viewer mode: read-only — no add or edit actions.'}
      </p>
    </div>
  )
}
