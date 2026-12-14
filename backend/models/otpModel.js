import mongoose from 'mongoose'

// One pending code per number. New numbers have no user yet, so this is separate from users.
const otpSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  codeHash: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  sentAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
  linkUserId: String, // set only when an old email account is linking this number
})
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export default mongoose.models.otp || mongoose.model('otp', otpSchema)
