import mongoose from 'mongoose'

const expectedDatabase = 'billaudit'

export function getDatabaseStatus() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
}

export async function connectDatabase() {
  const { MONGODB_URI } = process.env

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured. Set it in server/.env.')
  }

  const uriMatch = MONGODB_URI.match(/^mongodb(?:\+srv)?:\/\/[^/?#]+\/([^/?#]*)/i)
  if (!uriMatch) {
    throw new Error('MONGODB_URI is invalid. Check the Atlas connection string format.')
  }

  let databaseName
  try {
    databaseName = decodeURIComponent(uriMatch[1])
  } catch {
    throw new Error('MONGODB_URI is invalid. Check the Atlas connection string format.')
  }

  if (databaseName !== expectedDatabase) {
    throw new Error(`MONGODB_URI must target the "${expectedDatabase}" database.`)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.info('Connected to MongoDB.')
  } catch (connectionError) {
    if (connectionError?.code === 18) {
      throw new Error('MongoDB authentication failed. Check the Atlas database user and password.')
    }

    if (
      connectionError?.name === 'MongooseServerSelectionError' ||
      connectionError?.name === 'MongoNetworkError'
    ) {
      throw new Error('MongoDB is unreachable. Check Atlas network access and cluster availability.')
    }

    throw new Error('MongoDB connection failed. Check the Atlas configuration and try again.')
  }
}
