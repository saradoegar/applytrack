const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export async function api(path, method = 'GET', body) {
  const headers = {}
  const token = localStorage.getItem('token')
  if (token) headers.Authorization = 'Bearer ' + token
  if (body) headers['Content-Type'] = 'application/json'
  let response
  try {
    response = await fetch(base + path, { method, headers, body: JSON.stringify(body) })
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.')
  }
  if (response.status === 204) return
  const data = await response.json().catch(() => null)
  if (response.status === 401 && token) window.dispatchEvent(new Event('expired'))
  if (!response.ok || !data) throw new Error(data?.message || 'Unexpected server response.')
  return data
}
