import mongoose from 'mongoose'
import { eventsRepository } from '../repositories/events.repository.js'

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'No autenticado'
      })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'No tenés permisos para realizar esta acción'
      })
    }

    return next()
  }
}

export const authorizeEventOwnerOrAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'No autenticado'
      })
    }

    const { eventId } = req.params

    if (!mongoose.isValidObjectId(eventId)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID de evento inválido'
      })
    }

    const event = await eventsRepository.getEventById(eventId)
    if (!event) {
      return res.status(404).json({
        status: 'error',
        message: 'Evento no encontrado'
      })
    }

    const isAdmin = req.user.role === 'admin'
    const isOwner =
      Boolean(event.organizer) &&
      event.organizer.toString() === req.user._id.toString()

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        status: 'error',
        message: 'No tenés permisos para modificar este evento'
      })
    }

    req.event = event
    return next()
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        status: 'error',
        message: 'ID de evento inválido'
      })
    }

    console.error('Error en authorizeEventOwnerOrAdmin:', error)
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    })
  }
}
