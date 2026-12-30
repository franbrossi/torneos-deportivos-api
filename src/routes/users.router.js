import { Router } from 'express'
import { getUsers } from '../controllers/users.controller.js'
import { passportCall } from '../middlewares/passport.middleware.js'
import { authorizeRoles } from '../middlewares/authorization.middleware.js'

const router = Router()

router.get('/', passportCall('current'), authorizeRoles('admin'), getUsers)

export default router
