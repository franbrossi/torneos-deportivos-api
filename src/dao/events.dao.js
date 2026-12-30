import { EventModel } from '../models/Event.js'

class EventsDao {
  async findAll(filter = {}) {
    return EventModel.find(filter).sort({ date: 1, createdAt: -1 })
  }

  async findById(id) {
    return EventModel.findById(id)
  }

  async create(eventData) {
    return EventModel.create(eventData)
  }

  async updateById(id, updateData) {
    return EventModel.findByIdAndUpdate(id, updateData, {
      returnDocument: 'after',
      runValidators: true
    })
  }
}

export const eventsDao = new EventsDao()
