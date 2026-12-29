import passport from 'passport'
import { Strategy as LocalStrategy } from 'passport-local'
import { Strategy as JwtStrategy } from 'passport-jwt'
import { env } from './config.js'
import { usersRepository } from '../repositories/users.repository.js'
import { createHash, isValidPassword } from '../utils/hash.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 6
const COOKIE_NAME = 'currentUser'

const cookieExtractor = (req) => {
  if (req && req.cookies) {
    return req.cookies[COOKIE_NAME] || null
  }
  return null
}

const registerStrategies = () => {
  // Estrategia local: registro de usuarios
  passport.use(
    'register',
    new LocalStrategy(
      {
        usernameField: 'email',
        passReqToCallback: true,
        badRequestMessage: 'Faltan campos obligatorios'
      },
      async (req, email, password, done) => {
        try {
          const { first_name, last_name } = req.body || {}

          if (
            typeof first_name !== 'string' || !first_name.trim() ||
            typeof last_name !== 'string' || !last_name.trim() ||
            typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || !password.trim()
          ) {
            return done(null, false, {
              statusCode: 400,
              message: 'Faltan campos obligatorios'
            })
          }

          const normalizedFirstName = first_name.trim()
          const normalizedLastName = last_name.trim()
          const normalizedEmail = email.trim().toLowerCase()

          if (!EMAIL_REGEX.test(normalizedEmail)) {
            return done(null, false, {
              statusCode: 400,
              message: 'El formato del email no es válido'
            })
          }

          if (password.length < MIN_PASSWORD_LENGTH) {
            return done(null, false, {
              statusCode: 400,
              message: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`
            })
          }

          const existingUser = await usersRepository.getUserByEmail(normalizedEmail)
          if (existingUser) {
            return done(null, false, {
              statusCode: 409,
              message: 'El email ya está registrado'
            })
          }

          const hashedPassword = await createHash(password)

          const newUser = await usersRepository.createUser({
            first_name: normalizedFirstName,
            last_name: normalizedLastName,
            email: normalizedEmail,
            password: hashedPassword,
            role: 'user'
          })

          return done(null, newUser)
        } catch (error) {
          return done(error)
        }
      }
    )
  )

  // Estrategia local: login de usuarios
  passport.use(
    'login',
    new LocalStrategy(
      {
        usernameField: 'email',
        badRequestMessage: 'Email y contraseña son obligatorios'
      },
      async (email, password, done) => {
        try {
          if (
            typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || !password.trim()
          ) {
            return done(null, false, {
              statusCode: 400,
              message: 'Email y contraseña son obligatorios'
            })
          }

          const normalizedEmail = email.trim().toLowerCase()
          const user = await usersRepository.getUserByEmail(normalizedEmail)

          if (!user) {
            return done(null, false, {
              statusCode: 401,
              message: 'Credenciales inválidas'
            })
          }

          const validPassword = await isValidPassword(password, user.password)
          if (!validPassword) {
            return done(null, false, {
              statusCode: 401,
              message: 'Credenciales inválidas'
            })
          }

          return done(null, user)
        } catch (error) {
          return done(error)
        }
      }
    )
  )

  // Estrategia JWT: sesión actual desde cookie HTTP Only
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET no está configurado en las variables de entorno')
  }

  passport.use(
    'current',
    new JwtStrategy(
      {
        jwtFromRequest: cookieExtractor,
        secretOrKey: env.jwtSecret,
        algorithms: ['HS256']
      },
      async (jwtPayload, done) => {
        try {
          if (!jwtPayload?.id) {
            return done(null, false, {
              statusCode: 401,
              message: 'Token inválido o expirado'
            })
          }

          const user = await usersRepository.getUserById(jwtPayload.id)
          if (!user) {
            return done(null, false, {
              statusCode: 401,
              message: 'Usuario no encontrado'
            })
          }

          return done(null, user)
        } catch (error) {
          if (error.name === 'CastError') {
            return done(null, false, {
              statusCode: 401,
              message: 'Token inválido o expirado'
            })
          }
          return done(error)
        }
      }
    )
  )
}

export const initializePassport = () => {
  registerStrategies()
}
