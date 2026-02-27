import express from 'express';
import { protect, authorizeRoles } from '../middleware/auth.middleware.js';

const router = express.Router();

// Any logged in user
router.get('/profile', protect, (req, res) => {
  res.json(req.user);
});

// Admin only
router.get(
  '/admin-only',
  protect,
  authorizeRoles('admin'),
  (req, res) => {
    res.json({ message: 'Admin Access Granted' });
  }
);

// Doctor only
router.get(
  '/doctor-only',
  protect,
  authorizeRoles('doctor'),
  (req, res) => {
    res.json({ message: 'Doctor Access Granted' });
  }
);

export default router;