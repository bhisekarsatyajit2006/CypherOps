import express from 'express';
import { getDashboardStats } from '../controllers/analytics.controller.js';
import { protect, authorizeRoles } from '../middleware/auth.middleware.js';

const router = express.Router();

// Admin & Doctor dashboard
router.get(
  '/dashboard',
  protect,
  authorizeRoles('admin', 'doctor'),
  getDashboardStats
);

export default router;