import bcrypt from 'bcryptjs';
import Hospital from '../models/Hospital.js';
import User from '../models/User.js';

// Generate random string
const generateRandomString = (length = 8) => {
  return Math.random().toString(36).substring(2, 2 + length);
};

export const registerHospital = async (req, res, next) => {
  try {
    const { name, location, contactNumber, totalBeds } = req.body;

    if (!name || !location || !contactNumber || !totalBeds) {
      res.status(400);
      throw new Error('All fields required');
    }

    // Generate credentials
    const userId = `HOSP-${generateRandomString(5)}`;
    const passwordPlain = generateRandomString(8);

    const hashedPassword = await bcrypt.hash(passwordPlain, 10);

    const adminUser = await User.create({
      name: `${name} Admin`,
      email: `${userId}@hospital.com`,
      password: hashedPassword,
      role: 'admin',
    });

    const hospital = await Hospital.create({
      name,
      location,
      contactNumber,
      totalBeds,
      adminUser: adminUser._id,
    });

    // Link hospital to admin
    adminUser.hospital = hospital._id;
    await adminUser.save();

    res.status(201).json({
      message: 'Hospital registered successfully',
      hospitalId: hospital._id,
      generatedUserId: userId,
      generatedPassword: passwordPlain,
    });

  } catch (error) {
    next(error);
  }
};