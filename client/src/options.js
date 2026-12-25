export const statuses = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected']
export const priorities = ['Low', 'Medium', 'High']
export const workTypes = ['Remote', 'Hybrid', 'Onsite']

export function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
