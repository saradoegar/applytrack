import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import Auth from './Auth'
import Dashboard from './Dashboard'
import '@fontsource-variable/manrope'
import './style.css'

function App() {
  const [signedIn, setSignedIn] = useState(!!localStorage.getItem('token'))
  const [dark, setDark] = useState(localStorage.getItem('theme') === 'dark')
  const [toast, setToast] = useState(null)
  function notify(message, error = false) { setToast({ message, error }) }
  function logout() {
    localStorage.removeItem('token')
    setSignedIn(false)
  }
  function login(token) {
    localStorage.setItem('token', token)
    setSignedIn(true)
    notify('You’re signed in.')
  }

  useEffect(() => {
    function expire() {
      logout()
      notify('Session expired. Please sign in again.', true)
    }
    window.addEventListener('expired', expire)
    return () => window.removeEventListener('expired', expire)
  }, [])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  const theme = <button className="icon theme" aria-label="Switch theme" onClick={() => setDark(!dark)}>
    {dark ? <Sun /> : <Moon />}
  </button>
  const redirect = <Navigate replace to={signedIn ? '/dashboard' : '/login'} />
  return <>
    <Routes>
      {['login', 'register'].map(page => <Route key={page} path={'/' + page}
        element={signedIn ? redirect : <Auth key={page} register={page === 'register'} {...{ theme, login }} />} />)}
      <Route path="/dashboard" element={signedIn ? <Dashboard {...{ theme, logout, notify }} /> : redirect} />
      <Route path="*" element={redirect} />
    </Routes>
    {toast && <div role="status" className={'toast ' + (toast.error ? 'danger' : '')}>{toast.message}</div>}
  </>
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>)
