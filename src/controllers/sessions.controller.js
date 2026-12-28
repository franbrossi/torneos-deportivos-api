import { env } from '../config/config.js'
import { loginUser, registerUser } from '../services/sessions.service.js'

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

export const register = async (req, res) => {
  try {
    const user = await registerUser(req.body)

    return res.status(201).json({
      status: 'success',
      payload: user
    })
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        status: 'error',
        message: error.message
      })
    }

    if (error.code === 11000) {
      return res.status(409).json({
        status: 'error',
        message: 'El email ya está registrado'
      })
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        status: 'error',
        message: error.message
      })
    }

    console.error('Error en registro:', error)
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    })
  }
}

export const login = async (req, res) => {
  try {
    const token = await loginUser(req.body)

    res.cookie(COOKIE_NAME, token, {
      ...getCookieOptions(),
      maxAge: COOKIE_MAX_AGE
    })

    return res.status(200).json({
      status: 'success',
      message: 'Login correcto'
    })
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        status: 'error',
        message: error.message
      })
    }

    console.error('Error en login:', error)
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    })
  }
}

export const getCurrentUser = (req, res) => {
  return res.status(200).json({
    status: 'success',
    payload: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role
    }
  })
}

export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, getCookieOptions())

  return res.status(200).json({
    status: 'success',
    message: 'Sesión cerrada'
  })
}

