import mongoose from 'mongoose'

export async function connectDatabase() {
  const { MONGODB_URI } = process.env

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured. Set it in server/.env.')
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.info('Connected to MongoDB.')
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    throw new Error('MongoDB connection failed.', { cause: error })
  }
}
