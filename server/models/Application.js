import mongoose from 'mongoose'

export const statuses = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected']

function validDate(value) {
  if (!value) return true
  const date = new Date(value)
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(date) && date.toISOString().startsWith(value)
}

function validLink(value) {
  if (!value) return true
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

const dateField = { type: String, validate: [validDate, 'Enter a valid YYYY-MM-DD date.'] }
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  company: { type: String, required: true, trim: true, maxlength: 120 },
  role: { type: String, required: true, trim: true, maxlength: 120 },
  location: { type: String, trim: true, maxlength: 120 },
  workType: { type: String, enum: ['Remote', 'Hybrid', 'Onsite'], default: 'Remote' },
  status: { type: String, enum: statuses, default: 'Applied' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  deadline: dateField,
  appliedDate: dateField,
  jobLink: { type: String, trim: true, maxlength: 2048, validate: [validLink, 'Use an HTTP or HTTPS job link.'] },
  notes: { type: String, trim: true, maxlength: 5000 }
}, { timestamps: true })

export default mongoose.model('Application', schema)
