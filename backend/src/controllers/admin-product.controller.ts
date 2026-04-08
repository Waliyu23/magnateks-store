import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import Product from '../models/Product';
import { deleteImage } from '../config/cloudinary';

export const getAllProducts = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.max(1, parseInt(String(req.query.limit || '20'), 10) || 20);
  const skip = (page - 1) * limit;

  const search = String(req.query.search || '');
  const category = String(req.query.category || '');
  const status = String(req.query.status || '');
  const sort = String(req.query.sort || '-createdAt');

  const query: {
    $or?: Array<Record<string, unknown>>;
    category?: string;
    isActive?: boolean;
  } = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }

  if (category) {
    query.category = category;
  }

  if (status === 'active') query.isActive = true;
  if (status === 'inactive') query.isActive = false;

  const products = await Product.find(query)
    .populate('category', 'name slug')
    .sort(sort)
    .skip(skip)
    .limit(limit);

  const total = await Product.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

export const getLowStockProducts = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const threshold = Math.max(0, parseInt(String(req.query.threshold || '10'), 10) || 10);

  const products = await Product.find({
    isActive: true,
    stock: { $lte: threshold },
  }).sort({ stock: 1, updatedAt: 1 });

  res.status(200).json({
    success: true,
    data: { products },
  });
});

export const getTopSellingProducts = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const limit = Math.max(1, parseInt(String(req.query.limit || '10'), 10) || 10);

  const products = await Product.find({ isActive: true }).sort({ soldCount: -1 }).limit(limit);

  res.status(200).json({
    success: true,
    data: { products },
  });
});

export const updateProductStock = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const stock = Number(req.body.stock);

  if (!Number.isFinite(stock) || stock < 0) {
    res.status(400).json({
      success: false,
      message: 'Stock must be a non-negative number',
    });
    return;
  }

  const product = await Product.findById(id);
  if (!product) {
    res.status(404).json({
      success: false,
      message: 'Product not found',
    });
    return;
  }

  product.stock = stock;
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Stock updated successfully',
    data: { product },
  });
});

export const bulkUpdateStock = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const rawUpdates = req.body.updates;
  if (!Array.isArray(rawUpdates) || rawUpdates.length === 0) {
    res.status(400).json({
      success: false,
      message: 'updates must be a non-empty array',
    });
    return;
  }

  const updates = rawUpdates
    .map((entry) => ({
      productId: String(entry?.productId || ''),
      stock: Number(entry?.stock),
    }))
    .filter((entry) => entry.productId && Number.isFinite(entry.stock) && entry.stock >= 0);

  if (updates.length === 0) {
    res.status(400).json({
      success: false,
      message: 'No valid stock updates provided',
    });
    return;
  }

  const bulkOps = updates.map((update) => ({
    updateOne: {
      filter: { _id: update.productId },
      update: { stock: update.stock },
    },
  }));

  const result = await Product.bulkWrite(bulkOps);

  res.status(200).json({
    success: true,
    message: 'Stock updated successfully',
    data: { modified: result.modifiedCount },
  });
});

export const deleteProduct = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const product = await Product.findById(id);

  if (!product) {
    res.status(404).json({
      success: false,
      message: 'Product not found',
    });
    return;
  }

  product.isActive = false;
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
});

export const permanentlyDeleteProduct = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Product not found',
      });
      return;
    }

    for (const image of product.images) {
      try {
        await deleteImage(image.publicId);
      } catch {
        // Continue deleting product even if a cloud image cannot be removed.
      }
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Product permanently deleted',
    });
  }
);
