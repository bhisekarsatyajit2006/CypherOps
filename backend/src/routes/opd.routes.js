import express from 'express';
import {
  joinQueue,
  startConsultation,
  completeConsultation,
  getWaitingTime,
} from '../controllers/opd.controller.js';

import { protect, authorizeRoles } from '../middleware/auth.middleware.js';

const router = express.Router();

// Patient joins queue
router.post(
  '/join',
  protect,
  authorizeRoles('patient'),
  joinQueue
);

// Doctor actions
router.post(
  '/start',
  protect,
  authorizeRoles('doctor'),
  startConsultation
);

router.post(
  '/complete',
  protect,
  authorizeRoles('doctor'),
  completeConsultation
);

// Get waiting time (public)
router.get('/waiting/:doctorId', getWaitingTime);

export default router;