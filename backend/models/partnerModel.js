import mongoose from 'mongoose'

const partnerSchema = new mongoose.Schema({
  type: { type: String, enum: ['restaurant', 'delivery'], required: true },
  fullName: { type: String, required: true, trim: true, maxlength: 80 },
  phone: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  city: { type: String, required: true, trim: true, maxlength: 60 },
  businessName: { type: String, trim: true, maxlength: 100 },
  cuisines: { type: [String], default: [] },
  vehicleType: { type: String, trim: true },
  estimatedMonthly: { type: Number, default: 0 },
  status: { type: String, default: 'Under Review' },
}, { timestamps: true })

export default mongoose.models.partner || mongoose.model('partner', partnerSchema)
