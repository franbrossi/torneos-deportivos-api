import { usersRepository } from '../repositories/users.repository.js'
import { createHash } from '../utils/hash.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 6

const createHttpError = (message, statusCode) => {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

export const registerUser = async (payload) => {
  const { first_name, last_name, email, password } = payload || {}

  if (
    typeof first_name !== 'string' || !first_name.trim() ||
    typeof last_name !== 'string' || !last_name.trim() ||
    typeof email !== 'string' || !email.trim() ||
    typeof password !== 'string' || !password.trim()
  ) {
    throw createHttpError('Faltan campos obligatorios', 400)
  }

  const normalizedFirstName = first_name.trim()
  const normalizedLastName = last_name.trim()
  const normalizedEmail = email.trim().toLowerCase()

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw createHttpError('El formato del email no es válido', 400)
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw createHttpError(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`, 400)
  }

  const existingUser = await usersRepository.getUserByEmail(normalizedEmail)
  if (existingUser) {
    throw createHttpError('El email ya está registrado', 409)
  }

  const hashedPassword = await createHash(password)

  const newUser = await usersRepository.createUser({
    first_name: normalizedFirstName,
    last_name: normalizedLastName,
    email: normalizedEmail,
    password: hashedPassword,
    role: 'user'
  })

  return {
    id: newUser._id,
    first_name: newUser.first_name,
    last_name: newUser.last_name,
    email: newUser.email,
    role: newUser.role
  }
}
