import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import validator from 'validator'
import User from '../models/userModel.js'
import Food from '../models/foodModel.js'

function profile(user) {
  return {
    name: user.name || user.email?.split('@')[0] || 'User',
    email: user.email,
    phone: user.phone,
  }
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

export async function loginUser(req, res) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Enter your email and password.' })
  }
  try {
    const candidates = [...new Set([email, email.toLowerCase()])]
    const users = await User.find({
      email: { $in: candidates },
      password: { $exists: true },
    }).select('+password')
    if (!users.length) {
      return res.status(404).json({ success: false, message: "User doesn't exist" })
    }
    let matchedUser = null
    for (const user of users) {
      if (user.password && await bcrypt.compare(password, user.password)) {
        matchedUser = user
        break
      }
    }
    if (!matchedUser) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' })
    }
    await signIn(res, matchedUser, req.body?.guestCart)
  } catch (err) {
    console.log(err)
    res.status(500).json({ success: false, message: 'Could not sign in. Please try again.' })
  }
}

export async function registerUser(req, res) {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
  const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim() : ''
  const email = rawEmail.toLowerCase()
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  try {
    if (!name || name.length > 80) {
      return res.status(400).json({ success: false, message: 'Please enter your name.' })
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email.' })
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Please enter a strong password (min 8 characters).' })
    }
    const candidates = [...new Set([rawEmail, email])]
    const exists = await User.exists({
      email: { $in: candidates },
      password: { $exists: true },
    })
    if (exists) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' })
    }
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)
    const user = await User.create({ name, email, password: hashedPassword })
    await signIn(res, user, req.body?.guestCart)
  } catch (err) {
    console.log(err)
    res.status(500).json({ success: false, message: 'Could not create account. Please try again.' })
  }
}
