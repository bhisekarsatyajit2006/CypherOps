import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// ================= PROTECT ROUTE =================
export const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        message: 'Not authorized, token missing',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        message: 'User not found',
      });
    }

    req.user = user;

    // 🔎 Debug (remove later)
    console.log('Authenticated User:', {
      id: user._id,
      role: user.role,
    });

    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Not authorized, invalid token',
    });
  }
};

// ================= ROLE AUTHORIZATION =================
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'User not authenticated',
      });
    }

    if (!roles.includes(req.user.role)) {
      console.log(
        `Access denied. Required: ${roles}, but user has: ${req.user.role}`
      );

      return res.status(403).json({
        message: 'Access denied',
      });
    }

    next();
  };
};