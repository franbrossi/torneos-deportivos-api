import { env } from '../config/config.js'
import { CurrentUserDTO } from '../dto/current-user.dto.js'
import { generateToken } from '../utils/jwt.js'

const COOKIE_NAME = 'currentUser'
const COOKIE_MAX_AGE = 3600000

const getCookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: env.nodeEnv === 'production'
})

export const getSessionStatus = (req, res) => {
  return res.status(200).json({
    status: 'success',
    message: 'Módulo de sesiones activo'
  })
}

export const registerResponse = (req, res) => {
  return res.status(201).json({
    status: 'success',
    payload: {
      id: req.user._id.toString(),
      first_name: req.user.first_name,
      last_name: req.user.last_name,
      email: req.user.email,
      role: req.user.role
    }
  })
}

export const loginResponse = (req, res) => {
  const tokenUser = {
    id: req.user._id.toString(),
    email: req.user.email,
    role: req.user.role
  }

  const token = generateToken(tokenUser)

  res.cookie(COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: COOKIE_MAX_AGE
  })

  return res.status(200).json({
    status: 'success',
    message: 'Login correcto'
  })
}

export const getCurrentUser = (req, res) => {
  const userDTO = new CurrentUserDTO(req.user)

  return res.status(200).json({
    status: 'success',
    payload: userDTO
  })
}

export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, getCookieOptions())

  return res.status(200).json({
    status: 'success',
    message: 'Sesión cerrada'
  })
}
