import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, unique: true, sparse: true },
  email: String,
  password: { type: String, select: false }, // only old email accounts have one
  cartData: { type: Object, default: {} },
}, { minimize: false })

// Legacy accounts retain their email. Phone-only accounts can omit it.
// Non-unique so legacy/shared databases with duplicate emails can still build the index.
userSchema.index({ email: 1 }, {
  name: 'existing_email',
  partialFilterExpression: { email: { $type: 'string' } },
})

const User = mongoose.models.user || mongoose.model('user', userSchema)
export default User

export async function ensureUserIndexes() {
  try {
    const indexes = await User.collection.indexes()
    for (const index of indexes) {
      if ((index.name === 'email_1' || index.name === 'unique_existing_email') && index.unique) {
        try {
          await User.collection.dropIndex(index.name)
        } catch (error) {
          if (error.codeName !== 'IndexNotFound') throw error
        }
      }
    }
  } catch (error) {
    if (error.codeName !== 'NamespaceNotFound') throw error
  }
  await User.createIndexes()
}
