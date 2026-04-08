import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import Order from '../models/Order';
import User from '../models/User';

export const getAllCustomers = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.max(1, parseInt(String(req.query.limit || '20'), 10) || 20);
  const skip = (page - 1) * limit;
  const search = String(req.query.search || '');

  const query: {
    role: 'customer';
    $or?: Array<Record<string, unknown>>;
  } = { role: 'customer' };

  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const customers = await User.find(query).select('-password').sort('-createdAt').skip(skip).limit(limit);
  const total = await User.countDocuments(query);

  const customersWithOrderCount = await Promise.all(
    customers.map(async (customer) => {
      const orderCount = await Order.countDocuments({ user: customer._id });
      return {
        ...customer.toObject(),
        orderCount,
      };
    })
  );

  res.status(200).json({
    success: true,
    data: {
      customers: customersWithOrderCount,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

export const getCustomerById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const customer = await User.findById(id).select('-password');
  if (!customer) {
    res.status(404).json({
      success: false,
      message: 'Customer not found',
    });
    return;
  }

  const orders = await Order.find({ user: id }).sort('-createdAt');

  const totalOrders = orders.length;
  const totalSpent = orders
    .filter((order) => order.paymentStatus === 'paid')
    .reduce((sum, order) => sum + order.total, 0);
  const lastOrderDate = orders[0]?.createdAt || null;

  res.status(200).json({
    success: true,
    data: {
      customer: {
        ...customer.toObject(),
        statistics: {
          totalOrders,
          totalSpent,
          lastOrderDate,
        },
      },
      orders,
    },
  });
});
