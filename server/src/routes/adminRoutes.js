import express from 'express';
import { getAnalytics, getUsers, updateUserRole, getAgentLogs, getSettings, updateSettings } from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.get('/analytics', protect, authorize('admin', 'agent'), getAnalytics);
router.get('/users', protect, authorize('admin'), getUsers);
router.put('/users/:id/role', protect, authorize('admin'), updateUserRole);
router.get('/agent-logs', protect, authorize('admin'), getAgentLogs);
router.get('/settings', protect, authorize('admin'), getSettings);
router.put('/settings', protect, authorize('admin'), updateSettings);

export default router;
