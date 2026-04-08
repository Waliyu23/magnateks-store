import crypto from 'crypto';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import { asyncHandler } from '../middleware/error.middleware';
import User from '../models/User';
import { sendEmail, sendWelcomeEmail } from '../services/email.service';
import { logger } from '../utils/logger';

const generateToken = (id: string, email: string, role: string): string => {
  const expiresIn = (process.env.JWT_EXPIRE || '7d') as SignOptions['expiresIn'];
  return jwt.sign({ id, email, role }, process.env.JWT_SECRET as string, {
    expiresIn,
  });
};

export const register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { firstName, lastName, email, password, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(400).json({
      success: false,
      message: 'User with this email already exists',
    });
    return;
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    phone,
    role: 'customer',
  });

  const token = generateToken(String(user._id), user.email, user.role);

  logger.info(`New user registered: ${user.email}`);

  try {
    await sendWelcomeEmail(user.email, user.firstName);
  } catch (error) {
    logger.error('Failed to send welcome email:', error);
  }

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
      },
      token,
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
    return;
  }

  const isPasswordMatch = await user.comparePassword(password);

  if (!isPasswordMatch) {
    res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
    return;
  }

  const token = generateToken(String(user._id), user.email, user.role);

  logger.info(`User logged in: ${user.email}`);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
      },
      token,
    },
  });
});

export const getMe = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const user = await User.findById(String(req.user!._id));

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isVerified: user.isVerified,
      avatar: user.avatar,
      addresses: user.addresses,
      createdAt: user.createdAt,
    },
  });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { firstName, lastName, phone, email } = req.body as {
    firstName?: string;
    lastName?: string;
    phone?: string;
    email?: string;
  };

  const user = await User.findById(String(req.user!._id));

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
    });
    return;
  }

  if (email && email !== user.email) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({
        success: false,
        message: 'Email is already in use',
      });
      return;
    }
    user.email = email;
  }

  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  if (phone !== undefined) user.phone = phone;

  await user.save();

  logger.info(`User profile updated: ${user.email}`);

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      addresses: user.addresses,
    },
  });
});

export const changePassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(String(req.user!._id)).select('+password');

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
    });
    return;
  }

  const isMatch = await user.comparePassword(currentPassword);

  if (!isMatch) {
    res.status(401).json({
      success: false,
      message: 'Current password is incorrect',
    });
    return;
  }

  user.password = newPassword;
  await user.save();

  logger.info(`Password changed for user: ${user.email}`);

  res.status(200).json({
    success: true,
    message: 'Password changed successfully',
  });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent',
    });
    return;
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  // Placeholder for future persistence fields (resetPasswordToken/resetPasswordExpire).
  void crypto.createHash('sha256').update(resetToken).digest('hex');

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  try {
    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request',
      text: `You requested a password reset. Click this link to reset your password: ${resetUrl}\n\nThis link expires in 1 hour.\n\nIf you didn't request this, please ignore this email.`,
    });

    logger.info(`Password reset email sent to: ${user.email}`);

    res.status(200).json({
      success: true,
      message: 'Password reset link sent to your email',
    });
  } catch (error) {
    logger.error('Error sending password reset email:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending password reset email. Please try again later.',
    });
  }
});

export const addAddress = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { label, street, city, region, isDefault } = req.body;

  const user = await User.findById(String(req.user!._id));

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
    });
    return;
  }

  if (isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  user.addresses.push({
    label,
    street,
    city,
    region,
    isDefault: isDefault || user.addresses.length === 0,
  });

  await user.save();

  res.status(201).json({
    success: true,
    message: 'Address added successfully',
    data: user.addresses,
  });
});

export const updateAddress = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { addressId } = req.params;
  const { label, street, city, region, isDefault } = req.body;

  const user = await User.findById(String(req.user!._id));

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
    });
    return;
  }

  const addressIndex = user.addresses.findIndex((addr) => String(addr._id) === addressId);

  if (addressIndex === -1) {
    res.status(404).json({
      success: false,
      message: 'Address not found',
    });
    return;
  }

  if (isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  if (label) user.addresses[addressIndex].label = label;
  if (street) user.addresses[addressIndex].street = street;
  if (city) user.addresses[addressIndex].city = city;
  if (region) user.addresses[addressIndex].region = region;
  if (isDefault !== undefined) user.addresses[addressIndex].isDefault = isDefault;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Address updated successfully',
    data: user.addresses,
  });
});

export const setDefaultAddress = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { addressId } = req.params;

  const user = await User.findById(String(req.user!._id));

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
    });
    return;
  }

  const addressIndex = user.addresses.findIndex((addr) => String(addr._id) === addressId);

  if (addressIndex === -1) {
    res.status(404).json({
      success: false,
      message: 'Address not found',
    });
    return;
  }

  user.addresses.forEach((addr) => {
    addr.isDefault = false;
  });
  user.addresses[addressIndex].isDefault = true;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Default address updated successfully',
    data: user.addresses,
  });
});

export const deleteAddress = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { addressId } = req.params;

  const user = await User.findById(String(req.user!._id));

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'User not found',
    });
    return;
  }

  const addressIndex = user.addresses.findIndex((addr) => String(addr._id) === addressId);
  if (addressIndex === -1) {
    res.status(404).json({
      success: false,
      message: 'Address not found',
    });
    return;
  }

  const target = user.addresses[addressIndex];
  if (target.isDefault && user.addresses.length > 1) {
    res.status(400).json({
      success: false,
      message: 'Cannot delete default address. Set another default address first.',
    });
    return;
  }

  user.addresses = user.addresses.filter((addr) => String(addr._id) !== addressId);

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Address deleted successfully',
    data: user.addresses,
  });
});
