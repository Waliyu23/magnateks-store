import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import Order from '../models/Order';
import User from '../models/User';

export const getDashboardStats = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const totalRevenueResult = await Order.aggregate([
    { $match: { paymentStatus: 'paid' } },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);
  const totalRevenue = totalRevenueResult[0]?.total || 0;

  const monthlyRevenueResult = await Order.aggregate([
    {
      $match: {
        paymentStatus: 'paid',
        createdAt: { $gte: startOfMonth },
      },
    },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);
  const monthlyRevenue = monthlyRevenueResult[0]?.total || 0;

  const lastMonthRevenueResult = await Order.aggregate([
    {
      $match: {
        paymentStatus: 'paid',
        createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
      },
    },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);
  const lastMonthRevenue = lastMonthRevenueResult[0]?.total || 0;

  const totalOrders = await Order.countDocuments();
  const monthlyOrders = await Order.countDocuments({ createdAt: { $gte: startOfMonth } });
  const totalCustomers = await User.countDocuments({ role: 'customer' });

  const productsSoldResult = await Order.aggregate([
    { $match: { paymentStatus: 'paid' } },
    { $unwind: '$items' },
    { $group: { _id: null, total: { $sum: '$items.quantity' } } },
  ]);
  const productsSold = productsSoldResult[0]?.total || 0;

  const ordersByStatus = await Order.aggregate([
    { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
  ]);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const dailySales = await Order.aggregate([
    {
      $match: {
        paymentStatus: 'paid',
        createdAt: { $gte: thirtyDaysAgo },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalRevenue,
      monthlyRevenue,
      lastMonthRevenue,
      totalOrders,
      monthlyOrders,
      totalCustomers,
      productsSold,
      ordersByStatus,
      dailySales,
    },
  });
});

export const getSalesChartData = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const period = String(req.query.period || 'week');
  const now = new Date();
  const dateRange = new Date(now);

  let format = '%Y-%m-%d';
  if (period === 'year') {
    dateRange.setFullYear(dateRange.getFullYear() - 1);
    format = '%Y-%m';
  } else if (period === 'month') {
    dateRange.setDate(dateRange.getDate() - 30);
  } else {
    dateRange.setDate(dateRange.getDate() - 7);
  }

  const salesData = await Order.aggregate([
    {
      $match: {
        paymentStatus: 'paid',
        createdAt: { $gte: dateRange },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format, date: '$createdAt' } },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: { salesData },
  });
});
