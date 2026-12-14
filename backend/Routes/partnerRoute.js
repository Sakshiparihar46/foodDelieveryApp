import express from 'express'
import { applyPartner, listPartners, updatePartnerStatus, removePartner } from '../controllers/partnerController.js'
import adminAuth from '../middleware/adminAuth.js'

const partnerRouter = express.Router()
partnerRouter.post('/apply', applyPartner)
partnerRouter.get('/list', adminAuth, listPartners)
partnerRouter.post('/status', adminAuth, updatePartnerStatus)
partnerRouter.post('/remove', adminAuth, removePartner)

export default partnerRouter
