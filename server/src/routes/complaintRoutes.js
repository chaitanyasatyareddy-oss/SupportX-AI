import express from 'express';
import {
  submitComplaint,
  getComplaintById,
  getCitizenComplaints,
  getAllComplaintsPublic,
  submitCitizenFeedback
} from '../controllers/complaintController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/public', getAllComplaintsPublic);
router.get('/track/:id', getComplaintById);

// Protected Citizen routes
router.post('/', protect, submitComplaint);
router.get('/my', protect, getCitizenComplaints);
router.get('/:id', protect, getComplaintById);
router.post('/:id/feedback', protect, submitCitizenFeedback);

export default router;
