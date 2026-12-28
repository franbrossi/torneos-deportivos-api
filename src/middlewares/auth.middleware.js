import { verifyToken } from '../utils/jwt.js'

export const authMiddleware = (req, res, next) => {
  try {
    const token = req.cookies?.currentUser

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'No autenticado'
      })
    }

    const decoded = verifyToken(token)
    req.user = decoded
    next()
  } catch (error) {
    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'TokenExpiredError' ||
      error.name === 'NotBeforeError'
    ) {
      return res.status(401).json({
        status: 'error',
        message: 'Token inválido o expirado'
      })
    }

    console.error('Error en autenticación:', error)
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    })
  }
}
