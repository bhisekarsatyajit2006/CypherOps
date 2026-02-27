import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import User from './models/user.model.js';

dotenv.config();
connectDB();

const seedUsers = async () => {
  await User.deleteMany();

  const password = await bcrypt.hash('123456', 10);

  await User.create([
    {
      name: 'Admin User',
      email: 'admin@test.com',
      password,
      role: 'admin',
    },
    {
      name: 'Doctor User',
      email: 'doctor@test.com',
      password,
      role: 'doctor',
    },
    {
      name: 'Equipment Manager',
      email: 'equipment@test.com',
      password,
      role: 'equipment',
    },
  ]);

  console.log('✅ Users Seeded');
  process.exit();
};

seedUsers();