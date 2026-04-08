import Category from '../models/Category';
import { toSlug } from '../utils/helpers';
import { logger } from '../utils/logger';

interface DefaultCategory {
  name: string;
  description: string;
}

const DEFAULT_CATEGORIES: DefaultCategory[] = [
  {
    name: "Ladies' Fashion & Accessories",
    description: 'Trendy fashion items, clothing, shoes, bags, and accessories for women',
  },
  {
    name: "Men's Fashion & Accessories",
    description: 'Stylish clothing, shoes, watches, and accessories for men',
  },
  {
    name: 'Computers, Laptops & Accessories',
    description: 'Latest computers, laptops, and computing accessories',
  },
  {
    name: 'Mobile & Electronic Accessories',
    description: 'Smartphones, tablets, earphones, chargers, and mobile accessories',
  },
  {
    name: 'Home & Kitchen Appliances',
    description: 'Home appliances, kitchen gadgets, and cooking essentials',
  },
  {
    name: 'Household Essentials',
    description: 'Daily household items, cleaning supplies, and home organization',
  },
  {
    name: 'Personal Care Products',
    description: 'Beauty, skincare, haircare, and personal hygiene products',
  },
];

export const ensureDefaultCategories = async (): Promise<void> => {
  const activeCount = await Category.countDocuments({ isActive: true });

  if (activeCount > 0) {
    logger.info(`Category bootstrap skipped: ${activeCount} active categories already exist`);
    return;
  }

  const operations = DEFAULT_CATEGORIES.map((category) => {
    const slug = toSlug(category.name);
    return {
      updateOne: {
        filter: { slug },
        update: {
          $set: {
            name: category.name,
            slug,
            description: category.description,
            isActive: true,
          },
        },
        upsert: true,
      },
    };
  });

  const result = await Category.bulkWrite(operations);
  const newActiveCount = await Category.countDocuments({ isActive: true });

  logger.info(
    `Category bootstrap completed. Upserted: ${result.upsertedCount}, Modified: ${result.modifiedCount}, Active categories: ${newActiveCount}`
  );
};
