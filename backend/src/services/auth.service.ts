import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import User, { IUser } from '../models/User';

export interface RegisterUserInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  role?: IUser['role'];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}

export interface AuthPayload {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    role: IUser['role'];
    isVerified: boolean;
    avatar?: string;
    addresses?: IUser['addresses'];
  };
  token: string;
}

const generateToken = (id: string, email: string, role: IUser['role']): string => {
  const expiresIn = (process.env.JWT_EXPIRE || '7d') as SignOptions['expiresIn'];
  return jwt.sign({ id, email, role }, process.env.JWT_SECRET as string, { expiresIn });
};

const toAuthPayload = (user: IUser): AuthPayload => ({
  user: {
    id: String(user._id),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isVerified: user.isVerified,
    avatar: user.avatar,
    addresses: user.addresses,
  },
  token: generateToken(String(user._id), user.email, user.role),
});

export const registerUser = async (input: RegisterUserInput): Promise<AuthPayload> => {
  const existingUser = await User.findOne({ email: input.email });
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  const user = await User.create({
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    password: input.password,
    phone: input.phone,
    role: input.role || 'customer',
  });

  return toAuthPayload(user);
};

export const loginUser = async (input: LoginInput): Promise<AuthPayload> => {
  const user = await User.findOne({ email: input.email }).select('+password');
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const isPasswordValid = await user.comparePassword(input.password);
  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  return toAuthPayload(user);
};

export const getUserProfile = async (userId: string): Promise<IUser | null> => {
  return User.findById(userId);
};

export const updateUserProfile = async (
  userId: string,
  input: UpdateProfileInput
): Promise<IUser | null> => {
  const user = await User.findById(userId);
  if (!user) {
    return null;
  }

  if (input.email && input.email !== user.email) {
    const existing = await User.findOne({ email: input.email });
    if (existing) {
      throw new Error('Email is already in use');
    }
    user.email = input.email;
  }

  if (input.firstName !== undefined) user.firstName = input.firstName;
  if (input.lastName !== undefined) user.lastName = input.lastName;
  if (input.phone !== undefined) user.phone = input.phone;

  await user.save();
  return user;
};

export const changeUserPassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new Error('User not found');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
};

export const authService = {
  generateToken,
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  changeUserPassword,
};

export default authService;
