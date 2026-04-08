import mongoose from 'mongoose';
import { ensureDefaultCategories } from '../services/bootstrap.service';
import { logger } from '../utils/logger';

const connectDB = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI as string;

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not set');
    }

    const conn = await mongoose.connect(mongoUri, {
      // Prefer IPv4 in local dev to avoid intermittent DNS/IPv6 issues.
      family: 4,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 1,
    });

    logger.info(`MongoDB Connected: ${conn.connection.host}`);

    const shouldBootstrapCategories = process.env.BOOTSTRAP_DEFAULT_CATEGORIES !== 'false';
    if (shouldBootstrapCategories) {
      try {
        await ensureDefaultCategories();
      } catch (error) {
        logger.error('Category bootstrap failed:', error);
      }
    }

    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected');
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      logger.info('MongoDB connection closed through app termination');
      process.exit(0);
    });
  } catch (error) {
    logger.error('MongoDB connection failed:', error);
    process.exit(1);
  }
};

export default connectDB;
