import express from 'express';
import {
  getAssignedComplaints,
  updateComplaintStatus,
  submitResolution
} from '../controllers/officerController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.use(protect);
router.use(authorize('officer', 'admin'));

router.get('/complaints', getAssignedComplaints);
router.put('/complaints/:id/status', updateComplaintStatus);
router.post('/complaints/:id/resolve', submitResolution);

export default router;
