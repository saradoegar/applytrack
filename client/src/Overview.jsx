import { BriefcaseBusiness, CalendarClock, MessagesSquare, Trophy } from 'lucide-react'
import { statuses, formatDate } from './options'

export default function Overview({ stats, edit }) {
  const { counts, total, overdueCount, overdue, upcoming } = stats
  const metrics = [
    ['Total applications', total, BriefcaseBusiness, 'Applied'],
    ['Interviews', counts.Interview, MessagesSquare, 'Interview'],
    ['Offers', counts.Offer, Trophy, 'Offer'],
    ['Overdue deadlines', overdueCount, CalendarClock, 'Rejected']
  ]
  const deadlines = [...overdue, ...upcoming]
  return <>
    <div className="metrics">
      {metrics.map(([title, value, Icon, color]) => <article className="panel metric" key={title}>
        <span className={'tile ' + color}><Icon/></span>
        <div>{title}<strong>{value}</strong></div>
      </article>)}
    </div>
    <div className="overview">
      <section className="panel">
        <h2>Status overview</h2>
        {statuses.map(status => <div key={status} className={'bar ' + status}>
          {status}<div><span style={{ width: total ? counts[status] / total * 100 + '%' : 0 }}/></div>
          <b>{counts[status]}</b>
        </div>)}
      </section>
      <section className="panel">
        <h2>Upcoming deadlines</h2>
        <div className="dates">
          {!deadlines.length && <p>No active deadlines. Add a deadline to see it here.</p>}
          {deadlines.map(({ _id, company, role, deadline, daysLeft }) =>
            <button className="due" key={_id} onClick={() => edit(_id)}>
              <span><b>{company}</b><small>{role} · {formatDate(deadline)}</small></span>
              <span className={'badge ' + (daysLeft < 0 ? 'Rejected' : 'Applied')}>
                {daysLeft < 0 ? -daysLeft + 'd overdue' : daysLeft === 0 ? 'Today' : daysLeft === 1 ? '1 day left' : daysLeft + ' days left'}
              </span>
            </button>)}
        </div>
      </section>
    </div>
  </>
}
