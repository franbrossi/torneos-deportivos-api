import { usersRepository } from '../repositories/users.repository.js'

export const getUsers = async (req, res) => {
  try {
    const users = await usersRepository.getAllUsers()

    const payload = users.map((user) => ({
      id: user._id.toString(),
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }))

    return res.status(200).json({
      status: 'success',
      payload
    })
  } catch (error) {
    console.error('Error en getUsers:', error)
    return res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    })
  }
}
