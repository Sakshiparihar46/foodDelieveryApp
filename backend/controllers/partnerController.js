import validator from 'validator'
import Partner from '../models/partnerModel.js'

export async function applyPartner(req, res) {
  const {
    type,
    fullName,
    phone,
    email,
    city,
    businessName,
    cuisines,
    vehicleType,
    estimatedMonthly,
  } = req.body || {}

  if (!['restaurant', 'delivery'].includes(type)) {
    return res.status(400).json({ success: false, message: 'Select restaurant or delivery partner.' })
  }
  if (typeof fullName !== 'string' || !fullName.trim()) {
    return res.status(400).json({ success: false, message: 'Enter your full name.' })
  }
  const cleanPhone = typeof phone === 'string' ? phone.replace(/\D/g, '').slice(-10) : ''
  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    return res.status(400).json({ success: false, message: 'Enter a valid 10-digit Indian mobile number.' })
  }
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  if (!validator.isEmail(cleanEmail)) {
    return res.status(400).json({ success: false, message: 'Enter a valid email address.' })
  }
  if (typeof city !== 'string' || !city.trim()) {
    return res.status(400).json({ success: false, message: 'Select or enter your city.' })
  }
  if (type === 'restaurant' && (typeof businessName !== 'string' || !businessName.trim())) {
    return res.status(400).json({ success: false, message: 'Enter your restaurant or kitchen name.' })
  }
  if (type === 'delivery' && (typeof vehicleType !== 'string' || !vehicleType.trim())) {
    return res.status(400).json({ success: false, message: 'Select your vehicle type.' })
  }

  try {
    const application = await Partner.create({
      type,
      fullName: fullName.trim(),
      phone: '+91' + cleanPhone,
      email: cleanEmail,
      city: city.trim(),
      businessName: type === 'restaurant' ? businessName.trim() : undefined,
      cuisines: type === 'restaurant' && Array.isArray(cuisines) ? cuisines.slice(0, 6) : [],
      vehicleType: type === 'delivery' ? vehicleType.trim() : undefined,
      estimatedMonthly: Number.isFinite(Number(estimatedMonthly)) ? Number(estimatedMonthly) : 0,
    })
    res.status(201).json({
      success: true,
      application: {
        id: application._id,
        reference: 'PRT-' + String(application._id).slice(-6).toUpperCase(),
        type: application.type,
        fullName: application.fullName,
        businessName: application.businessName,
        city: application.city,
        status: application.status,
        createdAt: application.createdAt,
      },
    })
  } catch (err) {
    console.log(err)
    res.status(500).json({ success: false, message: 'Could not submit application. Please try again.' })
  }
}

export async function listPartners(req, res) {
  try {
    const partners = await Partner.find({}).sort({ createdAt: -1 })
    res.json({ success: true, data: partners })
  } catch (err) {
    console.log(err)
    res.status(500).json({ success: false, message: 'Could not load partner applications.' })
  }
}

const VALID_STATUSES = ['Under Review', 'Approved', 'Rejected']

export async function updatePartnerStatus(req, res) {
  const { partnerId, status } = req.body || {}
  if (!partnerId || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid partner status update.' })
  }
  try {
    const updated = await Partner.findByIdAndUpdate(
      partnerId,
      { status },
      { returnDocument: 'after' }
    )
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Application not found.' })
    }
    res.json({ success: true, message: 'Partner status updated', data: updated })
  } catch (err) {
    console.log(err)
    res.status(500).json({ success: false, message: 'Could not update status.' })
  }
}

export async function removePartner(req, res) {
  const { id } = req.body || {}
  if (!id) return res.status(400).json({ success: false, message: 'Application ID required.' })
  try {
    await Partner.findByIdAndDelete(id)
    res.json({ success: true, message: 'Application removed' })
  } catch (err) {
    console.log(err)
    res.status(500).json({ success: false, message: 'Could not remove application.' })
  }
}
