import mongoose from 'mongoose'
export async function connectDB(uri, dbName) {
  await mongoose.connect(uri, {dbName, serverSelectionTimeoutMS: 10000})
  console.log('Storage: MongoDB')
}
