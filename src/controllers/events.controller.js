import { eventsRepository } from '../repositories/events.repository.js'

const ALLOWED_STATUSES = ['scheduled', 'cancelled', 'finished']

const formatEvent = (event) => ({
  id: event._id.toString(),
  title: event.title,
  description: event.description,
  sport: event.sport,
  date: event.date,
  location: event.location,
  capacity: event.capacity,
  status: event.status,
  organizer: event.organizer ? event.organizer.toString() : null,
  createdAt: event.createdAt,
  updatedAt: event.updatedAt
})

export const getEvents = async (req, res) => {
  try {
    const filter = {}
    if (req.query.status && ALLOWED_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status
    }

    const events = await eventsRepository.getAllEvents(filter)

    return res.status(200).json({
      status: 'success',
      payload: events.map(formatEvent)
    })
  } catch (error) {
    console.error('Error en getEvents:', error)
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    })
  }
}

export const createEvent = async (req, res) => {
  try {
    const { title, description, sport, date, location, capacity } = req.body || {}

    if (
      typeof title !== 'string' || !title.trim() ||
      typeof sport !== 'string' || !sport.trim() ||
      typeof location !== 'string' || !location.trim() ||
      date === undefined || date === null || date === '' ||
      capacity === undefined || capacity === null || capacity === ''
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Faltan campos obligatorios (title, sport, date, location, capacity)'
      })
    }

    if (description !== undefined && typeof description !== 'string') {
      return res.status(400).json({
        status: 'error',
        message: 'La descripción debe ser un texto'
      })
    }

    const parsedDate = new Date(date)
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        status: 'error',
        message: 'La fecha no es válida'
      })
    }

    const parsedCapacity = Number(capacity)
    if (typeof capacity === 'boolean' || !Number.isInteger(parsedCapacity) || parsedCapacity < 1) {
      return res.status(400).json({
        status: 'error',
        message: 'El cupo (capacity) debe ser un número entero mayor o igual a 1'
      })
    }

    const newEvent = await eventsRepository.createEvent({
      title: title.trim(),
      description: description ? description.trim() : '',
      sport: sport.trim(),
      date: parsedDate,
      location: location.trim(),
      capacity: parsedCapacity,
      status: 'scheduled',
      organizer: req.user._id
    })

    return res.status(201).json({
      status: 'success',
      payload: formatEvent(newEvent)
    })
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        status: 'error',
        message: error.message
      })
    }

    console.error('Error en createEvent:', error)
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    })
  }
}

export const updateEvent = async (req, res) => {
  try {
    const { title, description, sport, date, location, capacity, status } = req.body || {}
    const updates = {}

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ status: 'error', message: 'El título no es válido' })
      }
      updates.title = title.trim()
    }

    if (description !== undefined) {
      if (typeof description !== 'string') {
        return res.status(400).json({ status: 'error', message: 'La descripción no es válida' })
      }
      updates.description = description.trim()
    }

    if (sport !== undefined) {
      if (typeof sport !== 'string' || !sport.trim()) {
        return res.status(400).json({ status: 'error', message: 'El deporte no es válido' })
      }
      updates.sport = sport.trim()
    }

    if (location !== undefined) {
      if (typeof location !== 'string' || !location.trim()) {
        return res.status(400).json({ status: 'error', message: 'La ubicación no es válida' })
      }
      updates.location = location.trim()
    }

    if (date !== undefined) {
      const parsedDate = new Date(date)
      if (date === null || date === '' || Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ status: 'error', message: 'La fecha no es válida' })
      }
      updates.date = parsedDate
    }

    if (capacity !== undefined) {
      const parsedCapacity = Number(capacity)
      if (
        typeof capacity === 'boolean' ||
        capacity === '' ||
        capacity === null ||
        !Number.isInteger(parsedCapacity) ||
        parsedCapacity < 1
      ) {
        return res.status(400).json({
          status: 'error',
          message: 'El cupo (capacity) debe ser un número entero mayor o igual a 1'
        })
      }
      updates.capacity = parsedCapacity
    }

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          status: 'error',
          message: `Estado inválido. Permitidos: ${ALLOWED_STATUSES.join(', ')}`
        })
      }
      updates.status = status
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No se enviaron campos válidos para actualizar'
      })
    }

    const updatedEvent = await eventsRepository.updateEvent(req.event._id, updates)

    return res.status(200).json({
      status: 'success',
      payload: formatEvent(updatedEvent)
    })
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        status: 'error',
        message: error.message
      })
    }

    console.error('Error en updateEvent:', error)
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    })
  }
}

export const cancelEvent = async (req, res) => {
  try {
    const cancelledEvent = await eventsRepository.updateEvent(req.event._id, {
      status: 'cancelled'
    })

    return res.status(200).json({
      status: 'success',
      message: 'Evento cancelado correctamente',
      payload: formatEvent(cancelledEvent)
    })
  } catch (error) {
    console.error('Error en cancelEvent:', error)
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    })
  }
}
