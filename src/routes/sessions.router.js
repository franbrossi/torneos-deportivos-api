import { Router } from 'express'
import {
  getCurrentUser,
  getSessionStatus,
  loginResponse,
  logout,
  registerResponse
} from '../controllers/sessions.controller.js'
import { passportCall } from '../middlewares/passport.middleware.js'

const router = Router()

router.get('/', getSessionStatus)
router.post('/register', passportCall('register'), registerResponse)
router.post('/login', passportCall('login'), loginResponse)
router.get('/current', passportCall('current'), getCurrentUser)
router.post('/logout', logout)

export default router
