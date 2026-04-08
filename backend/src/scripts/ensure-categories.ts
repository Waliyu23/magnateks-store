import dotenv from 'dotenv';
import connectDB from '../config/database';
import Category from '../models/Category';
import { logger } from '../utils/logger';

dotenv.config();

interface SeedCategory {
  name: string;
  description: string;
  isActive: boolean;
}

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

const defaultCategories: SeedCategory[] = [
  {
    name: "Ladies' Fashion & Accessories",
    description: 'Trendy fashion items, clothing, shoes, bags, and accessories for women',
    isActive: true,
  },
  {
    name: "Men's Fashion & Accessories",
    description: 'Stylish clothing, shoes, watches, and accessories for men',
    isActive: true,
  },
  {
    name: 'Computers, Laptops & Accessories',
    description: 'Latest computers, laptops, and computing accessories',
    isActive: true,
  },
  {
    name: 'Mobile & Electronic Accessories',
    description: 'Smartphones, tablets, earphones, chargers, and mobile accessories',
    isActive: true,
  },
  {
    name: 'Home & Kitchen Appliances',
    description: 'Home appliances, kitchen gadgets, and cooking essentials',
    isActive: true,
  },
  {
    name: 'Household Essentials',
    description: 'Daily household items, cleaning supplies, and home organization',
    isActive: true,
  },
  {
    name: 'Personal Care Products',
    description: 'Beauty, skincare, haircare, and personal hygiene products',
    isActive: true,
  },
];

async function ensureCategories() {
  try {
    await connectDB();

    const operations = defaultCategories.map((category) => {
      const slug = slugify(category.name);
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
    const activeCount = await Category.countDocuments({ isActive: true });

    logger.info(
      `Categories ensured. Upserted: ${result.upsertedCount}, Modified: ${result.modifiedCount}, Active categories: ${activeCount}`
    );
    process.exit(0);
  } catch (error) {
    logger.error('Failed to ensure categories:', error);
    process.exit(1);
  }
}

ensureCategories();
