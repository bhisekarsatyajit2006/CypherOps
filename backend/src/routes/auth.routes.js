import express from 'express';
import {
  loginUser,
  registerPatient,
  registerUserByAdmin,
} from '../controllers/auth.controller.js';

const router = express.Router();

// Public routes (Hackathon Mode)
router.post('/login', loginUser);
router.post('/register-patient', registerPatient);
router.post('/register-user', registerUserByAdmin); // 🔓 No protect

export default router;