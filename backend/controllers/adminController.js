import { createHash, timingSafeEqual } from 'node:crypto'
import jwt from 'jsonwebtoken'

function safeCompare(a, b) {
  const hashA = createHash('sha256').update(a).digest()
  const hashB = createHash('sha256').update(b).digest()
  return timingSafeEqual(hashA, hashB)
}

export function adminLogin(req, res) {
  const configuredEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const configuredPassword = process.env.ADMIN_PASSWORD || ''

  if (!configuredEmail || !configuredPassword) {
    return res.status(503).json({
      success: false,
      message: 'Admin credentials are not configured on this server.',
    })
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Enter admin email and password.' })
  }

  const emailMatches = safeCompare(email, configuredEmail)
  const passwordMatches = safeCompare(password, configuredPassword)

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ success: false, message: 'Invalid admin email or password.' })
  }

  const token = jwt.sign(
    { role: 'admin', email: configuredEmail },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )

  return res.json({
    success: true,
    token,
    admin: { email: configuredEmail },
  })
}

export function currentAdmin(req, res) {
  res.json({ success: true, admin: req.admin })
}
