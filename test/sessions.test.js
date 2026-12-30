import { after, before, beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import request from 'supertest'
import app from '../src/app.js'
import { UserModel } from '../src/models/User.js'

const BASE_USER = {
  first_name: 'Ana',
  last_name: 'Test',
  email: 'Ana@Mail.com ',
  password: 'Password123'
}

describe('API de salud y sesiones (Passport.js)', () => {
  let connected = false

  before(async () => {
    const testMongoUrl = process.env.TEST_MONGO_URL

    if (!testMongoUrl) {
      throw new Error('Configurá TEST_MONGO_URL en tu .env antes de correr npm test')
    }

    if (testMongoUrl === process.env.MONGO_URL) {
      throw new Error('TEST_MONGO_URL no puede ser igual a MONGO_URL')
    }

    await mongoose.connect(testMongoUrl)
    connected = true
  })

  beforeEach(async () => {
    await UserModel.deleteMany({})
  })

  after(async () => {
    if (connected) {
      await UserModel.deleteMany({})
      await mongoose.disconnect()
    }
  })

  it('GET /api/health devuelve 200 con status success', async () => {
    const res = await request(app).get('/api/health')

    assert.equal(res.status, 200)
    assert.equal(res.body.status, 'success')
  })

  it('POST /api/sessions/register crea usuario, normaliza email y oculta password', async () => {
    const res = await request(app)
      .post('/api/sessions/register')
      .send(BASE_USER)

    assert.equal(res.status, 201)
    assert.equal(res.body.status, 'success')
    assert.equal(res.body.payload.email, 'ana@mail.com')
    assert.equal(res.body.payload.role, 'user')
    assert.equal(res.body.payload.password, undefined)
  })

  it('POST /api/sessions/register devuelve 409 ante email duplicado', async () => {
    await request(app).post('/api/sessions/register').send(BASE_USER)

    const res = await request(app)
      .post('/api/sessions/register')
      .send({ ...BASE_USER, email: 'ana@mail.com' })

    assert.equal(res.status, 409)
    assert.equal(res.body.status, 'error')
    assert.equal(res.body.message, 'El email ya está registrado')
  })

  it('POST /api/sessions/register devuelve 400 si faltan campos obligatorios', async () => {
    const { first_name, ...incompleteUser } = BASE_USER

    const res = await request(app)
      .post('/api/sessions/register')
      .send(incompleteUser)

    assert.equal(res.status, 400)
    assert.equal(res.body.status, 'error')
    assert.equal(res.body.message, 'Faltan campos obligatorios')
  })

  it('POST /api/sessions/login válido devuelve 200 y cookie currentUser HttpOnly', async () => {
    await request(app).post('/api/sessions/register').send(BASE_USER)

    const res = await request(app)
      .post('/api/sessions/login')
      .send({ email: 'ana@mail.com', password: BASE_USER.password })

    assert.equal(res.status, 200)
    assert.equal(res.body.status, 'success')
    assert.equal(res.body.message, 'Login correcto')

    const setCookie = res.headers['set-cookie'] || []
    const authCookie = setCookie.find((cookie) => cookie.startsWith('currentUser='))
    assert.ok(authCookie, 'Debe enviarse la cookie currentUser')
    assert.match(authCookie, /HttpOnly/i)
  })

  it('POST /api/sessions/login devuelve 401 genérico con email inexistente o clave errónea', async () => {
    await request(app).post('/api/sessions/register').send(BASE_USER)

    const wrongEmail = await request(app)
      .post('/api/sessions/login')
      .send({ email: 'noexiste@mail.com', password: BASE_USER.password })

    const wrongPassword = await request(app)
      .post('/api/sessions/login')
      .send({ email: 'ana@mail.com', password: 'OtraPassword123' })

    assert.equal(wrongEmail.status, 401)
    assert.equal(wrongEmail.body.message, 'Credenciales inválidas')
    assert.equal(wrongPassword.status, 401)
    assert.equal(wrongPassword.body.message, 'Credenciales inválidas')
  })

  it('GET /api/sessions/current devuelve { id, email, role } con cookie válida y 401 tras logout', async () => {
    const agent = request.agent(app)

    await agent.post('/api/sessions/register').send(BASE_USER)
    await agent
      .post('/api/sessions/login')
      .send({ email: 'ana@mail.com', password: BASE_USER.password })

    const currentRes = await agent.get('/api/sessions/current')
    assert.equal(currentRes.status, 200)
    assert.equal(currentRes.body.status, 'success')
    assert.deepEqual(Object.keys(currentRes.body.payload).sort(), ['email', 'id', 'role'])
    assert.equal(currentRes.body.payload.email, 'ana@mail.com')
    assert.equal(currentRes.body.payload.password, undefined)

    const logoutRes = await agent.post('/api/sessions/logout')
    assert.equal(logoutRes.status, 200)
    assert.equal(logoutRes.body.message, 'Sesión cerrada')

    const afterLogoutRes = await agent.get('/api/sessions/current')
    assert.equal(afterLogoutRes.status, 401)
    assert.equal(afterLogoutRes.body.message, 'No autenticado')
  })

  it('GET /api/sessions/current devuelve 401 sin cookie', async () => {
    const res = await request(app).get('/api/sessions/current')

    assert.equal(res.status, 401)
    assert.equal(res.body.status, 'error')
    assert.equal(res.body.message, 'No autenticado')
  })

  it('GET /api/sessions/current devuelve 401 con token manipulado', async () => {
    const res = await request(app)
      .get('/api/sessions/current')
      .set('Cookie', ['currentUser=token.invalido.manipulado'])

    assert.equal(res.status, 401)
    assert.equal(res.body.status, 'error')
    assert.equal(res.body.message, 'Token inválido o expirado')
  })
})
