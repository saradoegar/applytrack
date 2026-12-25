import { useState } from 'react'
import { Columns3, ExternalLink, List, Pencil, Search, Trash2, Layers } from 'lucide-react'
import { statuses, formatDate } from './options'

function Record({ item, board, busy, edit, remove, change }) {
  const { _id, company, role, status, priority, location, workType, jobLink, deadline } = item
  return <article className="record">
    <div className="job"><b>{company}</b>{jobLink && <a href={jobLink} target="_blank" rel="noreferrer" aria-label="Open job link"><ExternalLink/></a>}
      <small>{role}</small></div>
    <div>{workType}<small>{location}</small></div>
    {board ? <select aria-label={'Status for ' + company} value={status} disabled={busy}
      onChange={event => change('/' + _id, 'PUT', { status: event.target.value }, 'Status updated.')}>
      {statuses.map(value => <option key={value}>{value}</option>)}
    </select> : <span className={'badge ' + status}>{status}</span>}
    <span className={'priority ' + priority}>{priority}</span>
    <span>{board && 'Due '}{formatDate(deadline)}</span>
    <div className="actions">
      <button className="icon" disabled={busy} aria-label={'Edit ' + company} onClick={() => edit(_id)}><Pencil/></button>
      <button className="icon" disabled={busy} aria-label={'Delete ' + company} onClick={() => remove(item)}><Trash2/></button>
    </div>
  </article>
}

export default function Applications({ items, total, filters, setFilters, loading, ...actions }) {
  const [board, setBoard] = useState(false)
  function filter(key) {
    return { value: filters[key], onChange: event => setFilters({ ...filters, [key]: event.target.value }) }
  }
  const record = item => <Record key={item._id} {...{ item, board, ...actions }}/>
  return <section className="panel applications">
    <div className="row"><h2>Applications</h2>
      <div className="views">
        <button aria-pressed={!board} onClick={() => setBoard(false)}><List/>List</button>
        <button aria-pressed={board} onClick={() => setBoard(true)}><Columns3/>Board</button>
      </div>
    </div>
    <div className="tools">
      <label className="field"><Search/><input type="search" aria-label="Search applications" placeholder="Search company or role" maxLength={120} {...filter('search')}/></label>
      <select aria-label="Filter by status" {...filter('status')}><option value="">All statuses</option>
        {statuses.map(value => <option key={value}>{value}</option>)}</select>
      <select aria-label="Sort applications" {...filter('sort')}><option value="newest">Newest first</option><option value="deadline">Nearest deadline</option></select>
    </div>
    {loading ? <p role="status">Loading applications…</p> : !total ?
      <div className="empty"><Layers/><h3>Track your first application</h3>
        <p>Add an application or explore the dashboard with six examples.</p>
        <button disabled={actions.busy} onClick={() => actions.change('/seed', 'POST', null, 'Six applications added.')}>Add sample data</button>
      </div> : !items.length ? <p>No matching applications. Try another search or status.</p> : board ?
      <div className="board">{statuses.map(status => {
        const group = items.filter(item => item.status === status)
        return <section key={status}><h3 className={'badge ' + status}>{status} · {group.length}</h3>{group.map(record)}</section>
      })}</div> :
      <div className="list">
        <div className="labels"><span>Company & role</span><span>Work type</span><span>Status</span><span>Priority</span><span>Deadline</span><span>Actions</span></div>
        {items.map(record)}
      </div>}
  </section>
}
