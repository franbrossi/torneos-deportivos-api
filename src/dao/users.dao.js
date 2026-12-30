import { UserModel } from '../models/User.js'

class UsersDao {
  async findAll(){
    return UserModel.find().select('-password')
  }
  async findByEmail(email) {
    return UserModel.findOne({ email })
  }

  async findById(id) {
    return UserModel.findById(id)
  }

  async create(userData) {
    return UserModel.create(userData)
  }
}

export const usersDao = new UsersDao()

