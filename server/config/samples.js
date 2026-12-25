export function dateFromToday(days = 0) {
  return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10)
}

export default function samples(user) {
  return [
    ['Stripe', 'Software Engineering Intern', 'San Francisco', 'Hybrid', 'Interview', 'High', 2],
    ['Figma', 'Product Design Intern', 'New York', 'Onsite', 'Assessment', 'High', -1],
    ['Notion', 'Frontend Developer', 'London', 'Hybrid', 'Applied', 'Medium', 7],
    ['Shopify', 'Data Science Intern', 'Toronto', 'Remote', 'Offer', 'High', 5],
    ['Canva', 'UX Research Intern', 'Sydney', 'Onsite', 'Rejected', 'Low', -4],
    ['Linear', 'Product Engineer', 'Berlin', 'Remote', 'Applied', 'Medium', 12]
  ].map(([company, role, location, workType, status, priority, days], index) => ({
    user, company, role, location, workType, status, priority,
    appliedDate: dateFromToday(-10 - index), deadline: dateFromToday(days)
  }))
}
