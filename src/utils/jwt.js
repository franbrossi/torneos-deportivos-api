import jwt from 'jsonwebtoken'
import { env } from '../config/config.js'

export const generateToken = (payload) => {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET no está configurado en las variables de entorno')
  }

  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    algorithm: 'HS256'
  })
}

export const verifyToken = (token) => {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET no está configurado en las variables de entorno')
  }

  return jwt.verify(token, env.jwtSecret, {
    algorithms: ['HS256']
  })
}
