import type { OrderStatus, PaymentStatus } from '../constants/order-status';
import type { GhanaRegion } from '../constants/ghana';
import type { PaymentMethod } from '../constants/payment-methods';

export interface OrderAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  region: GhanaRegion;
}

export interface OrderItem {
  product: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  variant?: {
    size?: string;
    color?: string;
    sku?: string;
  };
}

export interface OrderStatusHistory {
  status: OrderStatus;
  date: string;
  note?: string;
}

export interface OrderType {
  _id: string;
  orderNumber: string;
  user: string;
  items: OrderItem[];
  shippingAddress: OrderAddress;
  subtotal: number;
  shippingCost: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  transactionRef?: string;
  paymentId?: string;
  statusHistory: OrderStatusHistory[];
  createdAt: string;
  updatedAt: string;
}
