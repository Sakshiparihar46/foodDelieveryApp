import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/userModel.js'
import Food from '../models/foodModel.js'

function mobileNumber(input) {
  if (typeof input !== 'string') return null
  const digits = input.replace(/[\s()-]/g, '').replace(/^(?:\+?91|0)(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(digits) ? '+91' + digits : null
}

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

export function authenticate(mode) {
  return async (req, res) => {
    const { password, email, name, guestCart } = req.body || {}
    const phone = mobileNumber(req.body?.phone)
    if (!phone) return res.status(400).json({ message: 'Enter a valid 10-digit Indian mobile number.' })
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Enter a password with at least 8 characters.' })
    }
    try {
      let user
      if (mode === 'register') {
        if (typeof name !== 'string' || !name.trim() || name.length > 80) {
          return res.status(400).json({ message: 'Enter your name.' })
        }
        user = await User.create({ name, phone, password: await bcrypt.hash(password, 10) })
      } else {
        const link = mode === 'link'
        if (link && (typeof email !== 'string' || !email.trim())) {
          return res.status(400).json({ message: 'Enter your previous email address.' })
        }
        const query = link ? { email: email.trim(), phone: { $exists: false } } : { phone }
        user = await User.findOne(query).select('+password')
        if (!user || !(await bcrypt.compare(password, user.password))) {
          return res.status(401).json({ message: link ? 'Check your old login details or sign in with your linked phone.' : 'Check your mobile number and password.' })
        }
        if (link) {
          user = await User.findOneAndUpdate({ _id: user.id, ...query }, { phone }, { returnDocument: 'after' })
          if (!user) return res.status(409).json({ message: 'This account already has a number.' })
        }
      }
      await signIn(res, user, guestCart)
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ message: 'This number is already registered. Sign in instead.' })
      res.status(500).json({ message: 'Could not complete sign-in. Please try again.' })
    }
  }
}
