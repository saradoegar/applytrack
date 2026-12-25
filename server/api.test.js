import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import mongoose from 'mongoose'
import { connectDatabase } from './config/database.js'
import app from './app.js'

test('auth, validation, private applications and stats', async t => {
  const mongo = await MongoMemoryServer.create()
  process.env.MONGODB_URI = mongo.getUri()
  process.env.JWT_SECRET = randomUUID()
  t.after(async () => {
    await mongoose.disconnect()
    await mongo.stop()
  })
  await connectDatabase()
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())

  let token
  async function request(path, status = 200, method = 'GET', body) {
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/api' + path, {
      method, body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }
    })
    const data = response.status === 204 ? null : await response.json()
    assert.equal(response.status, status, path + ' ' + (data?.message || ''))
    return data
  }
  assert.deepEqual(await request('/health'), { status: 'ok' })
  await request('/unknown', 404)
  const base = '/applications'
  await request(base, 401)
  const account = { name: 'Tester', email: 'tester@example.org', password: randomUUID() }
  const registered = await request('/auth/register', 201, 'POST', account)
  assert.ok(registered.token)
  assert.ok(!('password' in registered.user))
  await request('/auth/register', 409, 'POST', account)
  await request('/auth/login', 401, 'POST', { ...account, password: randomUUID() })
  token = (await request('/auth/login', 200, 'POST', account)).token
  assert.ok(!('password' in await request('/auth/me')))
  await request(base, 400, 'POST', { company: 'Missing role' })
  const job = { company: 'A+B', role: 'Intern' }
  await request(base, 400, 'POST', { ...job, deadline: '2026-02-30' })
  const item = await request(base, 201, 'POST', job)
  const path = base + '/' + item._id
  assert.equal((await request(path)).company, job.company)
  await request(path, 400, 'PUT', { user: registered.user._id })
  await request(path, 200, 'PUT', { status: 'Interview' })
  assert.equal((await request(base + '?search=a%2Bb&status=Interview')).length, 1)
  assert.equal((await request(base + '/seed', 201, 'POST')).length, 6)
  const stats = await request(base + '/stats')
  assert.equal(stats.total, 7)
  assert.equal(stats.counts.Interview, 2)
  assert.equal(stats.overdueCount, 1)
  assert.equal(stats.upcoming[0].daysLeft, 2)
  assert.equal((await request(base + '?sort=deadline')).at(-1)._id, item._id)
  token = (await request('/auth/register', 201, 'POST', { ...account, email: 'second@example.org' })).token
  assert.equal((await request(base)).length, 0)
  assert.equal((await request(base + '/stats')).total, 0)
  await request(path, 404)
  await request(path, 404, 'PUT', job)
  await request(path, 404, 'DELETE')
  token = registered.token
  await request(path, 204, 'DELETE')
  await request(path, 404)
})
