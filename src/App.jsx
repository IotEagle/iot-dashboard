import { useState, useEffect } from 'react'
import Dashboard from './components/Dashboard'
import { signin } from './api/client'

const API_USER = import.meta.env.VITE_API_USERNAME
const API_PASS = import.meta.env.VITE_API_PASSWORD

export default function App() {
  const [auth, setAuth] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!API_USER || !API_PASS) {
      setError('VITE_API_USERNAME / VITE_API_PASSWORD not set in environment.')
      return
    }
    signin(API_USER, API_PASS)
      .then(data => {
        if (data.session) {
          setAuth({ session: data.session, user_id: data.user_id, username: API_USER })
        } else {
          setError(data.message || 'Auto-login failed')
        }
      })
      .catch(err => setError(err.response?.data?.message || 'Cannot reach API'))
  }, [])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        <div className="card text-center max-w-sm">
          <p className="text-danger font-medium mb-2">Dashboard Error</p>
          <p className="text-gray-500 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  if (!auth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        <div className="flex flex-col items-center gap-4">
          <svg className="animate-spin w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          <p className="text-gray-500 text-sm">Connecting to IoT API…</p>
        </div>
      </div>
    )
  }

  return <Dashboard auth={auth} onSignout={() => {}} />
}
