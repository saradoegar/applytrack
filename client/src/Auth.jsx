import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from './api'
import Brand from './Brand'
import Landscape from './Landscape'

export default function Auth({ register, theme, login }) {
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault()
    const body = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      const result = await api(register ? '/auth/register' : '/auth/login', 'POST', body)
      login(result.token)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return <main className="auth">
    <section className="intro">
      <Brand />
      <div className="pitch">
        <h1>Your next chapter<br/><span>starts here.</span></h1>
        <p>Track applications, stay ahead of deadlines,<br/>and land your next opportunity.</p>
      </div>
      <Landscape />
    </section>
    <section className="access">
      {theme}
      <form onSubmit={submit}>
        <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
        <p>{register ? 'Start tracking your applications in one place.' : 'Sign in to your ApplyTrack account.'}</p>
        {register && <label>Full name<span className="field"><UserRound/><input name="name" autoComplete="name" placeholder="Your name" required maxLength={80}/></span></label>}
        <label>Email address<span className="field"><Mail/><input name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254}/></span></label>
        <label htmlFor="password">Password</label>
        <div className="field"><LockKeyhole/><input id="password" name="password" type={visible ? 'text' : 'password'}
          autoComplete={register ? 'new-password' : 'current-password'} placeholder={register ? 'At least 8 characters' : 'Enter your password'} required minLength={8}/>
          <button type="button" className="icon" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff/> : <Eye/>}
          </button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy} className="primary">{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}<ArrowRight/></button>
        <div className="switch">{register ? 'Already have an account? ' : 'Don’t have an account? '}
          <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create account'}</Link>
        </div>
      </form>
    </section>
  </main>
}
