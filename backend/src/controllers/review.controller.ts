import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { asyncHandler } from '../middleware/error.middleware';
import Order from '../models/Order';
import Product from '../models/Product';
import Review from '../models/Review';
import { logger } from '../utils/logger';

const toObjectId = (value: string): Types.ObjectId | null => {
  if (!Types.ObjectId.isValid(value)) return null;
  return new Types.ObjectId(value);
};

const shouldAutoApproveReviews = (): boolean => process.env.REVIEW_AUTO_APPROVE !== 'false';

const recalculateProductRating = async (productId: Types.ObjectId): Promise<void> => {
  const stats = await Review.aggregate([
    {
      $match: {
        product: productId,
        isApproved: true,
      },
    },
    {
      $group: {
        _id: '$product',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length === 0) {
    await Product.findByIdAndUpdate(productId, { averageRating: 0, reviewCount: 0 });
    return;
  }

  const { averageRating, reviewCount } = stats[0] as { averageRating: number; reviewCount: number };
  await Product.findByIdAndUpdate(productId, {
    averageRating: Math.round(averageRating * 10) / 10,
    reviewCount,
  });
};

export const createReview = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const productId = Array.isArray(req.params.productId)
    ? req.params.productId[0]
    : req.params.productId;
  const { rating, title, comment } = req.body as {
    rating?: number;
    title?: string;
    comment?: string;
  };

  const productObjectId = toObjectId(productId);
  if (!productObjectId) {
    res.status(400).json({
      success: false,
      message: 'Invalid product id',
    });
    return;
  }

  if (!rating || rating < 1 || rating > 5 || !comment || comment.trim().length < 10) {
    res.status(400).json({
      success: false,
      message: 'Please provide a valid rating (1-5) and review comment (min 10 characters)',
    });
    return;
  }

  const product = await Product.findById(productObjectId);
  if (!product) {
    res.status(404).json({
      success: false,
      message: 'Product not found',
    });
    return;
  }

  const existingReview = await Review.findOne({
    product: productObjectId,
    user: req.user._id,
  });

  if (existingReview) {
    res.status(400).json({
      success: false,
      message: 'You have already reviewed this product',
    });
    return;
  }

  const hasPurchased = await Order.exists({
    user: req.user._id,
    paymentStatus: 'paid',
    'items.product': productObjectId,
  });

  const autoApprove = shouldAutoApproveReviews();

  const review = await Review.create({
    product: productObjectId,
    user: req.user._id,
    rating,
    title,
    comment,
    isVerifiedPurchase: Boolean(hasPurchased),
    isApproved: autoApprove,
  });

  logger.info(`Review created for product ${productId} by user ${String(req.user._id)}`);

  res.status(201).json({
    success: true,
    message: autoApprove
      ? 'Review submitted successfully.'
      : 'Review submitted successfully. It will be published after moderation.',
    data: { review },
  });
});

export const getProductReviews = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const productId = Array.isArray(req.params.productId)
    ? req.params.productId[0]
    : req.params.productId;
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.max(1, parseInt(String(req.query.limit || '10'), 10) || 10);
  const skip = (page - 1) * limit;

  const productObjectId = toObjectId(productId);
  if (!productObjectId) {
    res.status(400).json({
      success: false,
      message: 'Invalid product id',
    });
    return;
  }

  const ratingFilter = parseInt(String(req.query.rating || ''), 10);
  const rating = Number.isNaN(ratingFilter) ? undefined : ratingFilter;

  const allowedSort = new Set(['-createdAt', 'createdAt', '-helpful', 'helpful']);
  const rawSort = String(req.query.sort || '-createdAt');
  const sort = allowedSort.has(rawSort) ? rawSort : '-createdAt';

  const query: Record<string, unknown> = {
    product: productObjectId,
    isApproved: true,
  };
  if (rating && rating >= 1 && rating <= 5) {
    query.rating = rating;
  }

  const reviews = await Review.find(query)
    .populate('user', 'firstName lastName')
    .sort(sort)
    .skip(skip)
    .limit(limit);

  const total = await Review.countDocuments(query);

  const breakdownStats = await Review.aggregate([
    {
      $match: {
        product: productObjectId,
        isApproved: true,
      },
    },
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 },
      },
    },
  ]);

  const ratingBreakdown: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  breakdownStats.forEach((entry) => {
    const key = entry._id as 1 | 2 | 3 | 4 | 5;
    if (key >= 1 && key <= 5) {
      ratingBreakdown[key] = entry.count as number;
    }
  });

  res.status(200).json({
    success: true,
    data: {
      reviews,
      ratingBreakdown,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

export const updateReview = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const { reviewId } = req.params;
  const { rating, title, comment } = req.body as {
    rating?: number;
    title?: string;
    comment?: string;
  };

  const review = await Review.findOne({
    _id: reviewId,
    user: req.user._id,
  });

  if (!review) {
    res.status(404).json({
      success: false,
      message: 'Review not found',
    });
    return;
  }

  if (rating !== undefined) {
    if (rating < 1 || rating > 5) {
      res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5',
      });
      return;
    }
    review.rating = rating;
  }
  if (title !== undefined) review.title = title;
  if (comment !== undefined) {
    if (comment.trim().length < 10) {
      res.status(400).json({
        success: false,
        message: 'Review comment must be at least 10 characters',
      });
      return;
    }
    review.comment = comment;
  }

  const autoApprove = shouldAutoApproveReviews();
  review.isApproved = autoApprove;
  await review.save();
  await recalculateProductRating(review.product);

  res.status(200).json({
    success: true,
    message: autoApprove
      ? 'Review updated successfully.'
      : 'Review updated successfully. It will be reviewed again before publishing.',
    data: { review },
  });
});

export const deleteReview = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const { reviewId } = req.params;

  const review = await Review.findOne({
    _id: reviewId,
    user: req.user._id,
  });

  if (!review) {
    res.status(404).json({
      success: false,
      message: 'Review not found',
    });
    return;
  }

  const productId = review.product;
  await review.deleteOne();
  await recalculateProductRating(productId);

  res.status(200).json({
    success: true,
    message: 'Review deleted successfully',
  });
});

export const markReviewHelpful = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { reviewId } = req.params;

  const review = await Review.findById(reviewId);
  if (!review) {
    res.status(404).json({
      success: false,
      message: 'Review not found',
    });
    return;
  }

  review.helpful += 1;
  await review.save();

  res.status(200).json({
    success: true,
    message: 'Marked as helpful',
    data: { helpful: review.helpful },
  });
});

export const getUserReviews = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const reviews = await Review.find({ user: req.user._id })
    .populate('product', 'name images price slug')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    data: { reviews },
  });
});

export const approveReview = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { reviewId } = req.params;

  const review = await Review.findById(reviewId);
  if (!review) {
    res.status(404).json({
      success: false,
      message: 'Review not found',
    });
    return;
  }

  review.isApproved = true;
  await review.save();
  await recalculateProductRating(review.product);

  logger.info(`Review ${reviewId} approved by admin ${String(req.user?._id)}`);

  res.status(200).json({
    success: true,
    message: 'Review approved successfully',
    data: { review },
  });
});

export const getPendingReviews = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  const reviews = await Review.find({ isApproved: false })
    .populate('user', 'firstName lastName email')
    .populate('product', 'name images slug')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    data: { reviews },
  });
});
