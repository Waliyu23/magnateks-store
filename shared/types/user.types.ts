import type { GhanaRegion } from '../constants/ghana';

export type UserRole = 'customer' | 'admin';

export interface UserAddressType {
  _id?: string;
  label: string;
  street: string;
  city: string;
  region: GhanaRegion;
  isDefault: boolean;
}

export interface UserType {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: UserRole;
  isVerified: boolean;
  avatar?: string;
  addresses?: UserAddressType[];
  createdAt?: string;
  updatedAt?: string;
}
