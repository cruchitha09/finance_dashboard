import { useState } from 'react'
import Dashboard from './components/Dashboard.jsx'
import { normalizeRole } from './utils/role.js'

export default function App() {
  const [role, setRole] = useState(() => normalizeRole('viewer'))

  return (
    <Dashboard
      role={role}
      onRoleChange={(next) => setRole(normalizeRole(next))}
    />
  )
}
