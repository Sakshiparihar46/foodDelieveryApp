import jwt from 'jsonwebtoken'
import User from '../models/userModel.js'

export default async function authMiddleware(req, res, next) {
  try {
    const { id } = jwt.verify(req.headers.token, process.env.JWT_SECRET)
    req.user = await User.findById(id)
    if (!req.user) throw new Error('Unknown account')
    req.body ||= {}
    req.body.userId = id
  } catch {
    return res.status(401).json({ success: false, message: 'Please sign in again.' })
  }
  next()
}
