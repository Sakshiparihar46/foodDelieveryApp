import jwt from 'jsonwebtoken'

export default function adminAuth(req, res, next) {
  try {
    const token = req.headers.admintoken || req.headers.token
    if (!token) {
      return res.status(401).json({ success: false, message: 'Admin authorization required.' })
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const configuredEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
    if (decoded.role !== 'admin' || !configuredEmail || decoded.email !== configuredEmail) {
      return res.status(401).json({ success: false, message: 'Invalid admin session.' })
    }
    req.admin = { email: decoded.email }
    next()
  } catch {
    return res.status(401).json({ success: false, message: 'Admin session expired. Please sign in again.' })
  }
}
