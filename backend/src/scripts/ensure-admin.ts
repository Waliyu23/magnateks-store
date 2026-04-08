import dotenv from 'dotenv';
import connectDB from '../config/database';
import User from '../models/User';
import { logger } from '../utils/logger';

dotenv.config();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@magnateks.store';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';
const ADMIN_FIRST_NAME = process.env.ADMIN_FIRST_NAME || 'Admin';
const ADMIN_LAST_NAME = process.env.ADMIN_LAST_NAME || 'User';

async function ensureAdmin() {
  try {
    await connectDB();

    const existingUser = await User.findOne({ email: ADMIN_EMAIL }).select('+password');

    if (!existingUser) {
      await User.create({
        firstName: ADMIN_FIRST_NAME,
        lastName: ADMIN_LAST_NAME,
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        role: 'admin',
        isVerified: true,
      });

      logger.info(`Admin user created: ${ADMIN_EMAIL}`);
      logger.info(
        'Admin password is set from ADMIN_PASSWORD env (default is Admin@123 when unset).'
      );
      process.exit(0);
    }

    existingUser.firstName = ADMIN_FIRST_NAME;
    existingUser.lastName = ADMIN_LAST_NAME;
    existingUser.role = 'admin';
    existingUser.isVerified = true;
    existingUser.password = ADMIN_PASSWORD;
    await existingUser.save();

    logger.info(`Admin user updated/reset: ${ADMIN_EMAIL}`);
    logger.info(
      'Admin password is set from ADMIN_PASSWORD env (default is Admin@123 when unset).'
    );
    process.exit(0);
  } catch (error) {
    logger.error('Failed to ensure admin user:', error);
    process.exit(1);
  }
}

ensureAdmin();
