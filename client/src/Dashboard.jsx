import { useEffect, useState } from 'react'
import { LogOut, Plus } from 'lucide-react'
import { api } from './api'
import Brand from './Brand'
import Overview from './Overview'
import Applications from './Applications'
import Editor from './Editor'

export default function Dashboard({ logout, theme, notify }) {
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState(null)
  const [items, setItems] = useState([])
  const [filters, setFilters] = useState({ search: '', status: '', sort: 'newest' })
  const [revision, setRevision] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [selected, setSelected] = useState(null)
  const refresh = () => setRevision(value => value + 1)

  useEffect(() => {
    let active = true
    Promise.all([api('/auth/me'), api('/applications/stats')])
      .then(([profile, summary]) => {
        if (active) {
          setUser(profile)
          setStats(summary)
        }
      })
      .catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [revision])

  useEffect(() => {
    let active = true
    setError('')
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const results = await api('/applications?' + new URLSearchParams(filters))
        if (active) setItems(results)
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }, filters.search ? 250 : 0)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [filters, revision])

  async function edit(id) {
    setBusy(true)
    try {
      setSelected(await api('/applications/' + id))
    } catch (err) {
      notify(err.message, true)
    } finally {
      setBusy(false)
    }
  }

  async function change(path, method, body, message) {
    setBusy(true)
    try {
      await api('/applications' + path, method, body)
      setSelected(null)
      refresh()
      notify(message)
    } catch (err) {
      if (selected) throw err
      notify(err.message, true)
    } finally {
      setBusy(false)
    }
  }

  function remove(item) {
    if (window.confirm('Delete ' + item.role + ' at ' + item.company + '?')) {
      change('/' + item._id, 'DELETE', null, 'Application deleted.')
    }
  }

  return <>
    <header><div className="wrap row">
      <Brand/><div className="account">{user?.name}</div>{theme}
      <button onClick={logout} aria-label="Log out"><LogOut/><span>Log out</span></button>
    </div></header>
    <main className="wrap dashboard">
      <div className="heading row">
        <h1>Dashboard</h1>
        <button className="primary" disabled={busy || !user} onClick={() => setSelected({})}><Plus/>Add application</button>
      </div>
      {error ? <div className="panel empty" role="alert"><p>{error}</p><button onClick={refresh}>Try again</button></div>
        : !stats ? <p role="status">Loading dashboard…</p> : <>
          <Overview {...{ stats, edit }}/>
          <Applications {...{ items, filters, setFilters, loading, busy, edit, remove, change }} total={stats.total}/>
        </>}
    </main>
    {selected && <Editor item={selected} busy={busy} close={() => setSelected(null)} change={change}/>}
  </>
}
