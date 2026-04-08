import { Request, Response } from 'express';
import { deleteImage, uploadMultipleImages } from '../config/cloudinary';
import { asyncHandler } from '../middleware/error.middleware';
import Category from '../models/Category';
import Product from '../models/Product';
import { logger } from '../utils/logger';

const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

type ProductImageInput = {
  url: string;
  publicId: string;
  alt?: string;
  isPrimary?: boolean;
};

const parsePrimaryImageIndex = (value: unknown): number | null => {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
};

const ensurePrimaryImage = (images: ProductImageInput[]): ProductImageInput[] => {
  if (images.length === 0) return images;

  const hasPrimary = images.some((image) => image.isPrimary);
  if (hasPrimary) return images;

  return images.map((image, index) => ({
    ...image,
    isPrimary: index === 0,
  }));
};

const setPrimaryImageByIndex = (
  images: ProductImageInput[],
  requestedIndex: number | null
): ProductImageInput[] => {
  if (images.length === 0) return images;

  const clampedIndex =
    requestedIndex !== null && requestedIndex < images.length ? requestedIndex : 0;

  return images.map((image, index) => ({
    ...image,
    isPrimary: index === clampedIndex,
  }));
};

const setPrimaryImageByPublicId = (
  images: ProductImageInput[],
  publicId?: string
): ProductImageInput[] => {
  if (!publicId) {
    return ensurePrimaryImage(images);
  }

  const hasMatch = images.some((image) => image.publicId === publicId);
  if (!hasMatch) {
    return ensurePrimaryImage(images);
  }

  return images.map((image) => ({
    ...image,
    isPrimary: image.publicId === publicId,
  }));
};

export const getProducts = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 12;
  const skip = (page - 1) * limit;

  const filter: any = { isActive: true };

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = parseFloat(req.query.minPrice as string);
    if (req.query.maxPrice) filter.price.$lte = parseFloat(req.query.maxPrice as string);
  }

  if (req.query.brand) {
    filter.brand = req.query.brand;
  }

  if (req.query.search) {
    filter.$text = { $search: req.query.search as string };
  }

  if (req.query.featured === 'true') {
    filter.isFeatured = true;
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
      case 'popular':
        sort = { soldCount: -1 };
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
    count: products.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: products,
  });
});

export const getProductBySlug = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params;

    const product = await Product.findOne({ slug, isActive: true }).populate('category', 'name slug');

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Product not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  }
);

export const getProductById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');

  if (!product) {
    res.status(404).json({
      success: false,
      message: 'Product not found',
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: product,
  });
});

export const createProduct = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const {
    name,
    description,
    category,
    brand,
    price,
    compareAtPrice,
    stock,
    sku,
    tags,
    specifications,
    variants,
    isFeatured,
    primaryImageIndex: rawPrimaryImageIndex,
  } = req.body;

  const existingProduct = await Product.findOne({ sku });
  if (existingProduct) {
    res.status(400).json({
      success: false,
      message: 'Product with this SKU already exists',
    });
    return;
  }

  let images: ProductImageInput[] = [];

  if (req.files && Array.isArray(req.files)) {
    const uploadedImages = await uploadMultipleImages(req.files as Express.Multer.File[], 'products');
    images = uploadedImages.map((img, index) => ({
      url: img.url,
      publicId: img.publicId,
      alt: name,
      isPrimary: index === 0,
    }));
  }

  if (images.length === 0) {
    res.status(400).json({
      success: false,
      message: 'At least one product image is required',
    });
    return;
  }

  const primaryImageIndex = parsePrimaryImageIndex(rawPrimaryImageIndex);
  images = setPrimaryImageByIndex(images, primaryImageIndex);

  const product = await Product.create({
    name,
    description,
    category,
    brand,
    price,
    compareAtPrice,
    images,
    stock,
    sku,
    tags: tags || [],
    specifications: specifications || {},
    variants: variants || [],
    isFeatured: isFeatured || false,
  });

  logger.info(`Product created: ${product.name} by ${req.user!.email}`);

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product,
  });
});

export const updateProduct = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404).json({
      success: false,
      message: 'Product not found',
    });
    return;
  }

  if (req.body.sku && req.body.sku !== product.sku) {
    const existingProduct = await Product.findOne({ sku: req.body.sku });
    if (existingProduct) {
      res.status(400).json({
        success: false,
        message: 'Product with this SKU already exists',
      });
      return;
    }
  }

  const primaryImageIndex = parsePrimaryImageIndex(req.body.primaryImageIndex);
  const primaryImagePublicId =
    typeof req.body.primaryImagePublicId === 'string' ? req.body.primaryImagePublicId : '';

  if (req.files && Array.isArray(req.files) && req.files.length > 0) {
    const uploadedImages = await uploadMultipleImages(req.files as Express.Multer.File[], 'products');
    const newImages: ProductImageInput[] = uploadedImages.map((img) => ({
      url: img.url,
      publicId: img.publicId,
      alt: req.body.name || product.name,
      isPrimary: false,
    }));

    if (req.body.replaceImages === 'true') {
      for (const image of product.images) {
        try {
          await deleteImage(image.publicId);
        } catch (error) {
          logger.error(`Failed to delete image: ${image.publicId}`, error);
        }
      }
      product.images = setPrimaryImageByIndex(newImages, primaryImageIndex);
    } else {
      product.images = [...product.images, ...newImages];
    }
  }

  const updateFields = [
    'name',
    'description',
    'category',
    'brand',
    'price',
    'compareAtPrice',
    'stock',
    'sku',
    'tags',
    'specifications',
    'variants',
    'isActive',
    'isFeatured',
  ];

  updateFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      (product as any)[field] = req.body[field];
    }
  });

  if (req.body.replaceImages !== 'true') {
    if (primaryImagePublicId) {
      product.images = setPrimaryImageByPublicId(product.images as ProductImageInput[], primaryImagePublicId);
    } else if (primaryImageIndex !== null) {
      product.images = setPrimaryImageByIndex(product.images as ProductImageInput[], primaryImageIndex);
    } else {
      product.images = ensurePrimaryImage(product.images as ProductImageInput[]);
    }
  } else {
    product.images = ensurePrimaryImage(product.images as ProductImageInput[]);
  }

  await product.save();

  logger.info(`Product updated: ${product.name} by ${req.user!.email}`);

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: product,
  });
});

export const deleteProductImage = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id, publicId } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Product not found',
      });
      return;
    }

    const imageIndex = product.images.findIndex((img) => img.publicId === publicId);

    if (imageIndex === -1) {
      res.status(404).json({
        success: false,
        message: 'Image not found',
      });
      return;
    }

    try {
      await deleteImage(String(publicId));
    } catch (error) {
      logger.error(`Failed to delete image from Cloudinary: ${publicId}`, error);
    }

    product.images.splice(imageIndex, 1);
    product.images = ensurePrimaryImage(product.images as ProductImageInput[]);
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Image deleted successfully',
      data: product.images,
    });
  }
);

export const deleteProduct = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404).json({
      success: false,
      message: 'Product not found',
    });
    return;
  }

  product.isActive = false;
  await product.save();

  logger.info(`Product deleted (soft): ${product.name} by ${req.user!.email}`);

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
});

export const searchProducts = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { q } = req.query;

  if (!q) {
    res.status(400).json({
      success: false,
      message: 'Search query is required',
    });
    return;
  }

  const products = await Product.find({
    $text: { $search: q as string },
    isActive: true,
  })
    .populate('category', 'name slug')
    .limit(20);

  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  });
});

export const getSearchSuggestions = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const regex = rawQuery ? new RegExp(escapeRegex(rawQuery), 'i') : null;

    const products = regex
      ? await Product.find({
          isActive: true,
          $or: [
            { name: regex },
            { brand: regex },
            { tags: regex },
            { sku: regex },
          ],
        })
          .select('name slug price images')
          .sort({ soldCount: -1, reviewCount: -1, createdAt: -1 })
          .limit(6)
      : [];

    const categories = regex
      ? await Category.find({
          isActive: true,
          name: regex,
        })
          .select('name slug')
          .sort({ name: 1 })
          .limit(5)
      : [];

    const trendingProducts = await Product.find({ isActive: true })
      .sort({ soldCount: -1, reviewCount: -1, createdAt: -1 })
      .select('name')
      .limit(8);

    const trending = trendingProducts.map((product) => product.name);

    res.status(200).json({
      success: true,
      data: {
        products,
        categories,
        trending,
      },
    });
  }
);

export const getFeaturedProducts = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const limit = parseInt(req.query.limit as string, 10) || 8;

    const products = await Product.find({
      isFeatured: true,
      isActive: true,
    })
      .populate('category', 'name slug')
      .limit(limit)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  }
);

export const getRelatedProducts = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Product not found',
      });
      return;
    }

    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true,
    })
      .populate('category', 'name slug')
      .limit(4)
      .sort({ soldCount: -1 });

    res.status(200).json({
      success: true,
      count: relatedProducts.length,
      data: relatedProducts,
    });
  }
);

export const updateStock = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { stock } = req.body;

  if (stock === undefined || stock < 0) {
    res.status(400).json({
      success: false,
      message: 'Valid stock quantity is required',
    });
    return;
  }

  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404).json({
      success: false,
      message: 'Product not found',
    });
    return;
  }

  product.stock = stock;
  await product.save();

  logger.info(`Stock updated for ${product.name}: ${stock} by ${req.user!.email}`);

  res.status(200).json({
    success: true,
    message: 'Stock updated successfully',
    data: {
      id: product._id,
      name: product.name,
      stock: product.stock,
    },
  });
});
