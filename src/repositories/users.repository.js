import { usersDao } from '../dao/users.dao.js'

class UsersRepository {
  async getUserByEmail(email) {
    return usersDao.findByEmail(email)
  }

  async createUser(userData) {
    return usersDao.create(userData)
  }
}

export const usersRepository = new UsersRepository()
