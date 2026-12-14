import express from 'express'
import { adminLogin, currentAdmin } from '../controllers/adminController.js'
import adminAuth from '../middleware/adminAuth.js'

const adminRouter = express.Router()
adminRouter.post('/login', adminLogin)
adminRouter.get('/me', adminAuth, currentAdmin)

export default adminRouter
