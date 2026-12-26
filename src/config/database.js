import mongoose from 'mongoose'
import { env } from './config.js'

export const connectDB = async () => {
  if (!env.mongoUrl) {
    console.warn('MONGO_URL no definida: servidor iniciado sin conexión a MongoDB')
    return
  }

  try {
    await mongoose.connect(env.mongoUrl)
    console.log('Conectado a MongoDB')
  } catch (error) {
    console.error('Error al conectar con MongoDB:', error.message)
  }
}
