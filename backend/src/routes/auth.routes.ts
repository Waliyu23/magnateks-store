import { Router } from 'express';
import { body } from 'express-validator';
import {
  addAddress,
  changePassword,
  deleteAddress,
  forgotPassword,
  getMe,
  login,
  register,
  setDefaultAddress,
  updateAddress,
  updateProfile,
} from '../controllers/auth.controller';
import { protect } from '../middleware/auth.middleware';
import { runValidation } from '../middleware/validation.middleware';

const router = Router();

const registerValidation = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('phone')
    .optional()
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be 10 digits'),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

const updateProfileValidation = [
  body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('phone')
    .optional()
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be 10 digits'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];

const forgotPasswordValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
];

const addressValidation = [
  body('label').trim().notEmpty().withMessage('Address label is required'),
  body('street').trim().notEmpty().withMessage('Street address is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('region').trim().notEmpty().withMessage('Region is required'),
  body('isDefault').optional().isBoolean().withMessage('isDefault must be a boolean'),
];

router.post('/register', runValidation(registerValidation), register);
router.post('/login', runValidation(loginValidation), login);
router.post('/forgot-password', runValidation(forgotPasswordValidation), forgotPassword);

router.get('/me', protect, getMe);
router.put('/profile', protect, runValidation(updateProfileValidation), updateProfile);
router.put('/password', protect, runValidation(changePasswordValidation), changePassword);

router.post('/addresses', protect, runValidation(addressValidation), addAddress);
router.put('/addresses/:addressId', protect, runValidation(addressValidation), updateAddress);
router.put('/addresses/:addressId/default', protect, setDefaultAddress);
router.delete('/addresses/:addressId', protect, deleteAddress);

export default router;
