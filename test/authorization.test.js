import { after, before, beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import request from 'supertest'
import app from '../src/app.js'
import { UserModel } from '../src/models/User.js'
import { EventModel } from '../src/models/Event.js'

const SAMPLE_EVENT = {
  title: 'Torneo Apertura Fútbol 5',
  description: 'Fase de grupos y eliminatorias',
  sport: 'Fútbol',
  date: '2027-02-15T18:00:00.000Z',
  location: 'Predio Floresta',
  capacity: 16
}

const registerAndLogin = async (userData, promotedRole = 'user') => {
  const agent = request.agent(app)

  const registerRes = await agent.post('/api/sessions/register').send(userData)
  assert.equal(registerRes.status, 201)
  assert.equal(registerRes.body.payload.role, 'user')

  if (promotedRole !== 'user') {
    await UserModel.updateOne(
      { email: userData.email.trim().toLowerCase() },
      { $set: { role: promotedRole } }
    )
  }

  const loginRes = await agent.post('/api/sessions/login').send({
    email: userData.email,
    password: userData.password
  })
  assert.equal(loginRes.status, 200)

  return { agent, userId: registerRes.body.payload.id }
}

describe('Autorización por roles y propiedad de recursos', () => {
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
    await EventModel.deleteMany({})
    await UserModel.deleteMany({})
  })

  after(async () => {
    if (connected) {
      await EventModel.deleteMany({})
      await UserModel.deleteMany({})
      await mongoose.disconnect()
    }
  })

  it('Registro público ignora role elevado enviado en el body', async () => {
    const res = await request(app).post('/api/sessions/register').send({
      first_name: 'Intento',
      last_name: 'Admin',
      email: 'intento@mail.com',
      password: 'Password123',
      role: 'admin'
    })

    assert.equal(res.status, 201)
    assert.equal(res.body.payload.role, 'user')
  })

  it('Rutas privadas sin cookie devuelven 401', async () => {
    const createRes = await request(app).post('/api/events').send(SAMPLE_EVENT)
    const usersRes = await request(app).get('/api/users')
    const updateRes = await request(app)
      .put(`/api/events/${new mongoose.Types.ObjectId()}`)
      .send({ title: 'Editado' })

    assert.equal(createRes.status, 401)
    assert.equal(createRes.body.message, 'No autenticado')
    assert.equal(usersRes.status, 401)
    assert.equal(updateRes.status, 401)
  })

  it('POST /api/events con rol user devuelve 403', async () => {
    const { agent } = await registerAndLogin({
      first_name: 'Carlos',
      last_name: 'User',
      email: 'carlos@mail.com',
      password: 'Password123'
    })

    const res = await agent.post('/api/events').send(SAMPLE_EVENT)

    assert.equal(res.status, 403)
    assert.equal(res.body.status, 'error')
    assert.equal(res.body.message, 'No tenés permisos para realizar esta acción')
  })

  it('POST /api/events con rol organizer devuelve 201 y fija organizer desde el servidor', async () => {
    const fakeOrganizerId = new mongoose.Types.ObjectId().toString()
    const { agent, userId } = await registerAndLogin(
      {
        first_name: 'Laura',
        last_name: 'Org',
        email: 'laura@mail.com',
        password: 'Password123'
      },
      'organizer'
    )

    const res = await agent.post('/api/events').send({
      ...SAMPLE_EVENT,
      organizer: fakeOrganizerId
    })

    assert.equal(res.status, 201)
    assert.equal(res.body.status, 'success')
    assert.equal(res.body.payload.organizer, userId)
    assert.equal(res.body.payload.status, 'scheduled')

    const publicList = await request(app).get('/api/events')
    assert.equal(publicList.status, 200)
    assert.equal(publicList.body.payload.length, 1)
  })

  it('Valida propiedad: organizer no modifica evento ajeno (403), dueño y admin sí (200)', async () => {
    const org1 = await registerAndLogin(
      {
        first_name: 'Org',
        last_name: 'Uno',
        email: 'org1@mail.com',
        password: 'Password123'
      },
      'organizer'
    )
    const org2 = await registerAndLogin(
      {
        first_name: 'Org',
        last_name: 'Dos',
        email: 'org2@mail.com',
        password: 'Password123'
      },
      'organizer'
    )
    const admin = await registerAndLogin(
      {
        first_name: 'Super',
        last_name: 'Admin',
        email: 'admin@mail.com',
        password: 'Password123'
      },
      'admin'
    )

    const createRes = await org1.agent.post('/api/events').send(SAMPLE_EVENT)
    const eventId = createRes.body.payload.id

    const foreignEdit = await org2.agent
      .put(`/api/events/${eventId}`)
      .send({ title: 'Intento ajeno' })
    assert.equal(foreignEdit.status, 403)
    assert.equal(foreignEdit.body.message, 'No tenés permisos para modificar este evento')

    const ownerEdit = await org1.agent
      .put(`/api/events/${eventId}`)
      .send({ title: 'Torneo Apertura Actualizado', organizer: org2.userId })
    assert.equal(ownerEdit.status, 200)
    assert.equal(ownerEdit.body.payload.title, 'Torneo Apertura Actualizado')
    assert.equal(ownerEdit.body.payload.organizer, org1.userId)

    const adminEdit = await admin.agent
      .put(`/api/events/${eventId}`)
      .send({ capacity: 24 })
    assert.equal(adminEdit.status, 200)
    assert.equal(adminEdit.body.payload.capacity, 24)

    const foreignCancel = await org2.agent.delete(`/api/events/${eventId}`)
    assert.equal(foreignCancel.status, 403)

    const ownerCancel = await org1.agent.delete(`/api/events/${eventId}`)
    assert.equal(ownerCancel.status, 200)
    assert.equal(ownerCancel.body.payload.status, 'cancelled')
  })

  it('PUT /api/events/:eventId maneja ID inválido (400) e inexistente (404)', async () => {
    const admin = await registerAndLogin(
      {
        first_name: 'Admin',
        last_name: 'Test',
        email: 'admintest@mail.com',
        password: 'Password123'
      },
      'admin'
    )

    const invalidRes = await admin.agent
      .put('/api/events/no-es-un-id')
      .send({ title: 'Nuevo' })
    assert.equal(invalidRes.status, 400)

    const notFoundRes = await admin.agent
      .put(`/api/events/${new mongoose.Types.ObjectId()}`)
      .send({ title: 'Nuevo' })
    assert.equal(notFoundRes.status, 404)
  })

  it('GET /api/users restringe acceso a admin y oculta password', async () => {
    const user = await registerAndLogin({
      first_name: 'User',
      last_name: 'Comun',
      email: 'usercomun@mail.com',
      password: 'Password123'
    })
    const organizer = await registerAndLogin(
      {
        first_name: 'Org',
        last_name: 'Comun',
        email: 'orgcomun@mail.com',
        password: 'Password123'
      },
      'organizer'
    )
    const admin = await registerAndLogin(
      {
        first_name: 'Admin',
        last_name: 'Real',
        email: 'adminreal@mail.com',
        password: 'Password123'
      },
      'admin'
    )

    const userRes = await user.agent.get('/api/users')
    assert.equal(userRes.status, 403)

    const orgRes = await organizer.agent.get('/api/users')
    assert.equal(orgRes.status, 403)

    const adminRes = await admin.agent.get('/api/users')
    assert.equal(adminRes.status, 200)
    assert.equal(adminRes.body.status, 'success')
    assert.equal(adminRes.body.payload.length, 3)
    for (const u of adminRes.body.payload) {
      assert.equal(u.password, undefined)
    }
  })
})
