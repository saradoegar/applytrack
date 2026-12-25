import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { priorities, statuses, workTypes } from './options'

export default function Editor({ item, close, change, busy }) {
  const dialog = useRef(null)
  const [error, setError] = useState('')
  const editing = !!item._id
  useEffect(() => { dialog.current.showModal() }, [])

  async function save(event) {
    event.preventDefault()
    const body = Object.fromEntries(new FormData(event.currentTarget))
    if (!body.company.trim() || !body.role.trim()) return setError('Company and role are required.')
    if (body.jobLink && !/^https?:\/\//i.test(body.jobLink)) return setError('Use an HTTP or HTTPS link.')
    try {
      await change(editing ? '/' + item._id : '', editing ? 'PUT' : 'POST', body,
        editing ? 'Application updated.' : 'Application added.')
    } catch (err) {
      setError(err.message)
    }
  }

  function field(name, title, type = 'text', required = false) {
    return <label>{title}{required && ' *'}
      <input {...{ name, type, required }} maxLength={type === 'url' ? 2048 : 120} defaultValue={item[name]}/>
    </label>
  }
  function dropdown(name, title, options, fallback = options[0]) {
    return <label>{title}<select name={name} defaultValue={item[name] || fallback}>
      {options.map(option => <option key={option}>{option}</option>)}
    </select></label>
  }
  return <dialog ref={dialog} aria-labelledby="editor" onCancel={event => busy ? event.preventDefault() : close()}>
    <form onSubmit={save}>
      <div className="row"><h2 id="editor">{editing ? 'Edit' : 'Add'} application</h2>
        <button type="button" className="icon" disabled={busy} aria-label="Close" onClick={close}><X/></button>
      </div>
      <div className="formGrid">
        {field('company', 'Company', 'text', true)}
        {field('role', 'Role', 'text', true)}
        {field('location', 'Location')}
        {dropdown('workType', 'Work type', workTypes)}
        {dropdown('status', 'Status', statuses)}
        {dropdown('priority', 'Priority', priorities, 'Medium')}
        {field('appliedDate', 'Applied date', 'date')}
        {field('deadline', 'Deadline', 'date')}
      </div>
      {field('jobLink', 'Job link', 'url')}
      <label>Notes<textarea name="notes" rows="3" defaultValue={item.notes} maxLength={5000}/></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save application'}</button>
    </form>
  </dialog>
}
