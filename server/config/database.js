import mongoose from 'mongoose'

export async function connectDatabase() {
  if (!process.env.MONGODB_URI) throw new Error('Missing MONGODB_URI in server/.env')
  if (!process.env.JWT_SECRET?.trim()) throw new Error('Missing JWT_SECRET in server/.env')
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
}
