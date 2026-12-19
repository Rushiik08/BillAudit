import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { connectDatabase } from '../src/config/database.js'
import { createApp } from '../src/app.js'

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) })

const collectionName = 'billaudit_phase2_verification'
const testId = randomUUID()
let stage = 'database connection'
let server
let collection
let inserted = false
let failed = false

try {
  await connectDatabase()
  collection = mongoose.connection.db.collection(collectionName)
  console.info('Database connection verified.')

  stage = 'health endpoint'
  server = createServer(createApp())
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const address = server.address()
  const healthResponse = await fetch(`http://127.0.0.1:${address.port}/api/v1/health`)
  const health = await healthResponse.json()
  assert.equal(healthResponse.status, 200, 'Health endpoint must report healthy')
  assert.equal(health.database, 'connected', 'Health endpoint must report database connection')
  assert.equal(health.status, 'ok', 'Health endpoint must report application status')
  console.info('Health endpoint verified.')

  stage = 'test document insertion'
  await collection.insertOne({ _id: testId, status: 'created' })
  inserted = true

  stage = 'test document retrieval'
  const createdDocument = await collection.findOne({ _id: testId })
  assert.equal(createdDocument?.status, 'created', 'Inserted document must be retrievable')

  stage = 'test document update'
  const updateResult = await collection.updateOne(
    { _id: testId },
    { $set: { status: 'updated' } },
  )
  assert.equal(updateResult.modifiedCount, 1, 'Test document must be updated')
  const updatedDocument = await collection.findOne({ _id: testId })
  assert.equal(updatedDocument?.status, 'updated', 'Updated document must be retrievable')

  stage = 'test document deletion'
  const deleteResult = await collection.deleteOne({ _id: testId })
  assert.equal(deleteResult.deletedCount, 1, 'Test document must be deleted')
  inserted = false
  console.info('Test document insert, retrieve, update, and delete verified.')
} catch (error) {
  failed = true
  console.error(`Database verification failed during ${stage}.`)
  if (error?.message?.startsWith('MONGODB_URI')) {
    console.error(error.message)
  } else if (stage === 'database connection' && error?.message?.startsWith('MongoDB')) {
    console.error(error.message)
  }
} finally {
  if (inserted && collection) {
    try {
      await collection.deleteOne({ _id: testId })
      console.info('Temporary test document cleanup completed.')
    } catch {
      failed = true
      console.error('Temporary test document cleanup failed.')
    }
  }

  if (server?.listening) {
    try {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()))
      })
    } catch {
      failed = true
      console.error('Temporary health listener shutdown failed.')
    }
  }

  if (mongoose.connection.readyState !== 0) {
    try {
      await mongoose.disconnect()
      console.info('MongoDB verification connection closed.')
    } catch {
      failed = true
      console.error('MongoDB verification connection shutdown failed.')
    }
  }
}

if (failed) process.exitCode = 1
