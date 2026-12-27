import { UserModel } from '../models/User.js'

class UsersDao {
  async findByEmail(email) {
    return UserModel.findOne({ email })
  }

  async create(userData) {
    return UserModel.create(userData)
  }
}

export const usersDao = new UsersDao()
