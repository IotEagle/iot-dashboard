import { useState, useEffect } from 'react'
import Login from './components/Login'
import Dashboard from './components/Dashboard'

const AUTH_KEY = 'iot_dashboard_auth'

export default function App() {
  const [auth, setAuth] = useState(null)

  // Restore session from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(AUTH_KEY)
    if (saved) {
      try {
        setAuth(JSON.parse(saved))
      } catch {}
    }
  }, [])

  const handleLogin = (authData) => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(authData))
    setAuth(authData)
  }

  const handleSignout = () => {
    localStorage.removeItem(AUTH_KEY)
    setAuth(null)
  }

  if (!auth) return <Login onLogin={handleLogin} />
  return <Dashboard auth={auth} onSignout={handleSignout} />
}
