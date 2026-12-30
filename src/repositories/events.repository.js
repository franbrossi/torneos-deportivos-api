import { eventsDao } from '../dao/events.dao.js'

class EventsRepository {
  async getAllEvents(filter = {}) {
    return eventsDao.findAll(filter)
  }

  async getEventById(id) {
    return eventsDao.findById(id)
  }

  async createEvent(eventData) {
    return eventsDao.create(eventData)
  }

  async updateEvent(id, updateData) {
    return eventsDao.updateById(id, updateData)
  }
}

export const eventsRepository = new EventsRepository()
