import express from 'express';
import {
  requestAdmission,
  allocateBed,
} from '../controllers/admission.controller.js';

import { protect, authorizeRoles } from '../middleware/auth.middleware.js';

const router = express.Router();

// Patient requests admission
router.post(
  '/request',
  protect,
  authorizeRoles('patient'),
  requestAdmission
);

// Admin allocates bed
router.post(
  '/allocate',
  protect,
  authorizeRoles('admin'),
  allocateBed
);

export default router;