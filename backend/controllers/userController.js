import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/userModel.js'
import Otp from '../models/otpModel.js'
import Food from '../models/foodModel.js'
import { sendOtp, smsReady } from '../config/sms.js'

const OTP_LIFETIME = 5 * 60 * 1000
const RESEND_AFTER = 30 * 1000
const MAX_ATTEMPTS = 5

function mobileNumber(input) {
  if (typeof input !== 'string') return null
  const digits = input.replace(/[\s()-]/g, '').replace(/^(?:\+?91|0)(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(digits) ? '+91' + digits : null
}

const hash = (phone, code) => createHmac('sha256', process.env.JWT_SECRET).update(phone + ':' + code).digest('hex')

function profile(user) {
  return { name: user.name, phone: user.phone }
}

export async function currentUser(req, res) {
  res.json({ success: true, user: profile(req.user), cartData: req.user.cartData })
}

async function signIn(res, user, guestCart) {
  const entries = Object.entries(guestCart || {}).filter(([id, qty]) =>
    /^[a-f0-9]{24}$/.test(id) && Number.isSafeInteger(qty) && qty > 0 && qty <= 100
  )
  if (entries.length) {
    const foods = await Food.find({ _id: { $in: entries.map(([id]) => id) } }).select('_id')
    const increments = Object.fromEntries(foods.map(food => ['cartData.' + food.id, guestCart[food.id]]))
    if (foods.length) user = await User.findByIdAndUpdate(user._id, { $inc: increments }, { returnDocument: 'after' })
  }
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '14d' })
  res.json({ success: true, token, user: profile(user), cartData: user.cartData })
}

// An old email account proves ownership once with its password before taking a number.
async function accountToLink(email, password) {
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim()) return null
  const users = await User.find({
    email: email.trim(),
    phone: { $exists: false },
    password: { $exists: true },
  }).select('+password')
  for (const user of users) {
    if (user.password && await bcrypt.compare(password, user.password)) return user
  }
  return null
}

export async function requestOtp(req, res) {
  const { email, password } = req.body || {}
  const phone = mobileNumber(req.body?.phone)
  if (!phone) return res.status(400).json({ message: 'Enter a valid 10-digit Indian mobile number.' })
  if (!smsReady()) return res.status(503).json({ message: 'OTP sending is not set up on this server.' })
  try {
    const existing = await User.exists({ phone })
    let linkUserId = null
    if (email !== undefined) {
      const account = await accountToLink(email, password)
      if (!account) return res.status(401).json({ message: 'Check your old email and password.' })
      if (existing) return res.status(409).json({ message: 'This number is already registered. Sign in instead.' })
      linkUserId = account.id
    }
    const now = Date.now()
    const code = String(randomInt(1000000)).padStart(6, '0')
    // The filter skips a code sent moments ago, so the upsert then hits the unique phone index.
    await Otp.findOneAndUpdate(
      { phone, sentAt: { $lte: new Date(now - RESEND_AFTER) } },
      { codeHash: hash(phone, code), sentAt: new Date(now), expiresAt: new Date(now + OTP_LIFETIME), attempts: 0, linkUserId },
      { upsert: true }
    )
    await sendOtp(phone, code)
    res.json({ success: true, isNewUser: !existing && !linkUserId })
  } catch (error) {
    if (error.code === 11000) return res.status(429).json({ message: 'Please wait 30 seconds before asking for another OTP.' })
    res.status(500).json({ message: 'Could not send the OTP. Please try again.' })
  }
}

export async function verifyOtp(req, res) {
  const { code, name, guestCart } = req.body || {}
  const phone = mobileNumber(req.body?.phone)
  if (!phone || typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ message: 'Enter the 6-digit OTP.' })
  }
  try {
    const otp = await Otp.findOneAndUpdate(
      { phone, expiresAt: { $gt: new Date() }, attempts: { $lt: MAX_ATTEMPTS } },
      { $inc: { attempts: 1 } },
      { returnDocument: 'after' }
    )
    if (!otp) return res.status(401).json({ message: 'This OTP has expired. Ask for a new one.' })
    if (!timingSafeEqual(Buffer.from(otp.codeHash), Buffer.from(hash(phone, code)))) {
      return res.status(401).json({ message: 'Wrong OTP. Please check and try again.' })
    }
    let user = otp.linkUserId ? null : await User.findOne({ phone })
    if (!user && !otp.linkUserId && (typeof name !== 'string' || !name.trim() || name.length > 80)) {
      return res.status(400).json({ message: 'Enter your name.' })
    }
    // Deleting first means one code can sign in only once.
    const used = await Otp.deleteOne({ _id: otp._id, codeHash: otp.codeHash })
    if (!used.deletedCount) return res.status(401).json({ message: 'This OTP has already been used.' })
    if (otp.linkUserId) {
      user = await User.findOneAndUpdate({ _id: otp.linkUserId, phone: { $exists: false } }, { phone }, { returnDocument: 'after' })
      if (!user) return res.status(409).json({ message: 'This account already has a number.' })
    } else if (!user) {
      user = await User.create({ name, phone })
    }
    await signIn(res, user, guestCart)
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'This number is already registered. Sign in instead.' })
    res.status(500).json({ message: 'Could not complete sign-in. Please try again.' })
  }
}
