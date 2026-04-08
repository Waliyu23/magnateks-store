export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface OrderItem {
  product:
    | string
    | {
        _id: string;
        name: string;
        slug?: string;
        images?: Array<{ url: string }>;
      };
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

export interface OrderShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  region: string;
}

export interface OrderStatusHistory {
  status: OrderStatus;
  date: string;
  note?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: OrderShippingAddress;
  subtotal: number;
  shippingCost: number;
  total: number;
  orderStatus: OrderStatus;
  paymentMethod: 'mtn_momo' | 'vodafone_cash' | 'airtel_tigo' | 'card' | 'cod';
  paymentStatus: PaymentStatus;
  paymentId?: string;
  transactionRef?: string;
  statusHistory: OrderStatusHistory[];
  createdAt: string;
  updatedAt: string;
}

export interface OrdersPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface OrdersResponseData {
  orders: Order[];
  pagination: OrdersPagination;
}
