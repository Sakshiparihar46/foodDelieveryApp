import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, unique: true, sparse: true },
  email: String,
  password: { type: String, select: false }, // only old email accounts have one
  cartData: { type: Object, default: {} },
}, { minimize: false })

// Legacy accounts retain their email. Phone-only accounts can omit it.
userSchema.index({ email: 1 }, {
  name: 'unique_existing_email',
  unique: true,
  partialFilterExpression: { email: { $type: 'string' } },
})

const User = mongoose.models.user || mongoose.model('user', userSchema)
export default User

export async function ensureUserIndexes() {
  await User.createIndexes()
  const indexes = await User.collection.indexes()
  const legacy = indexes.find(index => index.name === 'email_1' && index.unique && !index.partialFilterExpression)
  if (legacy) {
    try {
      await User.collection.dropIndex(legacy.name)
    } catch (error) {
      if (error.codeName !== 'IndexNotFound') throw error
    }
  }
}
