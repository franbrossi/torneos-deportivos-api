import { usersDao } from '../dao/users.dao.js'

class UsersRepository {
  async getAllUsers() {
    return usersDao.findAll()
  }
  async getUserByEmail(email) {
    return usersDao.findByEmail(email)
  }

  async getUserById(id) {
    return usersDao.findById(id)
  }

  async createUser(userData) {
    return usersDao.create(userData)
  }
}

export const usersRepository = new UsersRepository()
