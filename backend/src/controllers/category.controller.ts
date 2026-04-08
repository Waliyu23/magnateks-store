import { Request, Response } from 'express';
import { deleteImage, uploadImage } from '../config/cloudinary';
import { asyncHandler } from '../middleware/error.middleware';
import Category from '../models/Category';
import Product from '../models/Product';
import { logger } from '../utils/logger';

export const getCategories = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories,
  });
});

export const getCategoryBySlug = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params;

    const category = await Category.findOne({ slug, isActive: true });

    if (!category) {
      res.status(404).json({
        success: false,
        message: 'Category not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  }
);

export const getCategoryById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404).json({
      success: false,
      message: 'Category not found',
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: category,
  });
});

export const getProductsByCategory = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params;
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 12;
    const skip = (page - 1) * limit;

    const category = await Category.findOne({ slug, isActive: true });

    if (!category) {
      res.status(404).json({
        success: false,
        message: 'Category not found',
      });
      return;
    }

    const filter: any = {
      category: category._id,
      isActive: true,
    };

    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = parseFloat(req.query.minPrice as string);
      if (req.query.maxPrice) filter.price.$lte = parseFloat(req.query.maxPrice as string);
    }

    if (req.query.brand) {
      filter.brand = req.query.brand;
    }

    if (req.query.inStock === 'true') {
      filter.stock = { $gt: 0 };
    }

    let sort: any = { createdAt: -1 };
    if (req.query.sort) {
      switch (req.query.sort) {
        case 'price-asc':
          sort = { price: 1 };
          break;
        case 'price-desc':
          sort = { price: -1 };
          break;
        case 'name-asc':
          sort = { name: 1 };
          break;
        case 'name-desc':
          sort = { name: -1 };
          break;
        case 'rating':
          sort = { averageRating: -1 };
          break;
        default:
          break;
      }
    }

    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      category: {
        id: category._id,
        name: category.name,
        slug: category.slug,
        description: category.description,
      },
      count: products.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: products,
    });
  }
);

export const createCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { name, description } = req.body;

  const existingCategory = await Category.findOne({ name });
  if (existingCategory) {
    res.status(400).json({
      success: false,
      message: 'Category with this name already exists',
    });
    return;
  }

  let image: string | undefined;
  if (req.file) {
    const uploadedImage = await uploadImage(req.file, 'categories');
    image = uploadedImage.url;
  }

  const category = await Category.create({
    name,
    description,
    image,
  });

  logger.info(`Category created: ${category.name} by ${req.user!.email}`);

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: category,
  });
});

export const updateCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404).json({
      success: false,
      message: 'Category not found',
    });
    return;
  }

  if (req.body.name && req.body.name !== category.name) {
    const existingCategory = await Category.findOne({ name: req.body.name });
    if (existingCategory) {
      res.status(400).json({
        success: false,
        message: 'Category with this name already exists',
      });
      return;
    }
  }

  if (req.file) {
    if (category.image) {
      const publicId = category.image.split('/').pop()?.split('.')[0];
      if (publicId) {
        try {
          await deleteImage(`magnateks/categories/${publicId}`);
        } catch (error) {
          logger.error('Failed to delete old category image', error);
        }
      }
    }

    const uploadedImage = await uploadImage(req.file, 'categories');
    category.image = uploadedImage.url;
  }

  if (req.body.name) category.name = req.body.name;
  if (req.body.description !== undefined) category.description = req.body.description;
  if (req.body.isActive !== undefined) category.isActive = req.body.isActive;

  await category.save();

  logger.info(`Category updated: ${category.name} by ${req.user!.email}`);

  res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    data: category,
  });
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404).json({
      success: false,
      message: 'Category not found',
    });
    return;
  }

  const productCount = await Product.countDocuments({ category: category._id });

  if (productCount > 0) {
    res.status(400).json({
      success: false,
      message: `Cannot delete category with ${productCount} products. Please reassign or delete products first.`,
    });
    return;
  }

  if (category.image) {
    const publicId = category.image.split('/').pop()?.split('.')[0];
    if (publicId) {
      try {
        await deleteImage(`magnateks/categories/${publicId}`);
      } catch (error) {
        logger.error('Failed to delete category image', error);
      }
    }
  }

  await category.deleteOne();

  logger.info(`Category deleted: ${category.name} by ${req.user!.email}`);

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully',
  });
});

export const getCategoryStats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404).json({
      success: false,
      message: 'Category not found',
    });
    return;
  }

  const productCount = await Product.countDocuments({ category: category._id });

  const activeProductCount = await Product.countDocuments({
    category: category._id,
    isActive: true,
  });

  const inStockCount = await Product.countDocuments({
    category: category._id,
    isActive: true,
    stock: { $gt: 0 },
  });

  res.status(200).json({
    success: true,
    data: {
      category: {
        id: category._id,
        name: category.name,
        slug: category.slug,
      },
      stats: {
        totalProducts: productCount,
        activeProducts: activeProductCount,
        inStockProducts: inStockCount,
        outOfStockProducts: activeProductCount - inStockCount,
      },
    },
  });
});
