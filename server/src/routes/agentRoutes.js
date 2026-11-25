import express from 'express';
import { getAgentLogs, runAgentSimulation } from '../controllers/agentController.js';

const router = express.Router();

router.get('/logs', getAgentLogs);
router.post('/simulate', runAgentSimulation);

export default router;
