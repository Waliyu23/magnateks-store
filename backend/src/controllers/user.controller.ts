import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { asyncHandler } from '../middleware/error.middleware';
import Order from '../models/Order';
import Product from '../models/Product';
import User from '../models/User';
import Wishlist from '../models/Wishlist';

export const getProfile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const user = await User.findById(req.user._id).select('-password');
  if (!user) {
    res.status(404).json({ success: false, message: 'User not found' });
    return;
  }

  res.json({
    success: true,
    data: {
      user,
    },
  });
});

export const getUserStats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const userId = req.user._id;

  const [totalOrders, completedOrders, pendingOrders, cancelledOrders, spending] = await Promise.all([
    Order.countDocuments({ user: userId }),
    Order.countDocuments({ user: userId, paymentStatus: 'paid' }),
    Order.countDocuments({ user: userId, orderStatus: { $in: ['pending', 'processing', 'shipped'] } }),
    Order.countDocuments({ user: userId, orderStatus: 'cancelled' }),
    Order.aggregate([
      { $match: { user: new Types.ObjectId(String(userId)), paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      totalOrders,
      completedOrders,
      pendingOrders,
      cancelledOrders,
      totalSpent: spending[0]?.total || 0,
    },
  });
});

export const getWishlist = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const wishlist = await Wishlist.findOne({ user: req.user._id })
    .populate('products')
    .lean();

  res.json({
    success: true,
    data: {
      products: wishlist?.products || [],
      count: wishlist?.products?.length || 0,
    },
  });
});

export const addToWishlist = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const productId = String(req.params.productId);
  if (!Types.ObjectId.isValid(productId)) {
    res.status(400).json({ success: false, message: 'Invalid product id' });
    return;
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404).json({ success: false, message: 'Product not found' });
    return;
  }

  const wishlist =
    (await Wishlist.findOne({ user: req.user._id })) ||
    (await Wishlist.create({ user: req.user._id, products: [] }));

  const alreadyExists = wishlist.products.some((id) => String(id) === productId);
  if (!alreadyExists) {
    wishlist.products.push(new Types.ObjectId(productId));
    await wishlist.save();
  }

  await wishlist.populate('products');

  res.status(201).json({
    success: true,
    message: alreadyExists ? 'Product already in wishlist' : 'Product added to wishlist',
    data: {
      products: wishlist.products,
      count: wishlist.products.length,
    },
  });
});

export const removeFromWishlist = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const productId = String(req.params.productId);
  if (!Types.ObjectId.isValid(productId)) {
    res.status(400).json({ success: false, message: 'Invalid product id' });
    return;
  }

  const wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    res.status(404).json({ success: false, message: 'Wishlist not found' });
    return;
  }

  const before = wishlist.products.length;
  wishlist.products = wishlist.products.filter((id) => String(id) !== productId);

  if (before === wishlist.products.length) {
    res.status(404).json({ success: false, message: 'Product not in wishlist' });
    return;
  }

  await wishlist.save();
  await wishlist.populate('products');

  res.json({
    success: true,
    message: 'Product removed from wishlist',
    data: {
      products: wishlist.products,
      count: wishlist.products.length,
    },
  });
});

export const clearWishlist = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const wishlist =
    (await Wishlist.findOne({ user: req.user._id })) ||
    (await Wishlist.create({ user: req.user._id, products: [] }));

  wishlist.products = [];
  await wishlist.save();

  res.json({
    success: true,
    message: 'Wishlist cleared',
    data: {
      products: [],
      count: 0,
    },
  });
});

export default {
  getProfile,
  getUserStats,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
};
