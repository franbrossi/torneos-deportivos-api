import { Router } from 'express'
import {
  cancelEvent,
  createEvent,
  getEvents,
  updateEvent
} from '../controllers/events.controller.js'
import { passportCall } from '../middlewares/passport.middleware.js'
import {
  authorizeEventOwnerOrAdmin,
  authorizeRoles
} from '../middlewares/authorization.middleware.js'

const router = Router()

router.get('/', getEvents)
router.post(
  '/',
  passportCall('current'),
  authorizeRoles('admin', 'organizer'),
  createEvent
)
router.put(
  '/:eventId',
  passportCall('current'),
  authorizeRoles('admin', 'organizer'),
  authorizeEventOwnerOrAdmin,
  updateEvent
)
router.delete(
  '/:eventId',
  passportCall('current'),
  authorizeRoles('admin', 'organizer'),
  authorizeEventOwnerOrAdmin,
  cancelEvent
)

export default router

