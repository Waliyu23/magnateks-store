import dotenv from 'dotenv';
import connectDB from '../config/database';
import Category from '../models/Category';
import Product from '../models/Product';
import User from '../models/User';
import { logger } from '../utils/logger';

dotenv.config();

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

const categories = [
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

const sampleProducts = [
  {
    name: 'Elegant Ankara Print Dress',
    description: 'Beautiful African print dress with modern cut. Perfect for special occasions.',
    price: 150.0,
    compareAtPrice: 200.0,
    stock: 25,
    sku: 'LAD-ANK-001',
    tags: ['dress', 'ankara', 'african print', 'ladies'],
    isFeatured: true,
    specifications: {
      Material: '100% Cotton',
      'Available Sizes': 'S, M, L, XL',
      'Care Instructions': 'Hand wash cold',
    },
  },
  {
    name: 'Classic Handbag',
    description: 'Stylish leather handbag with multiple compartments',
    price: 120.0,
    stock: 40,
    sku: 'LAD-BAG-001',
    tags: ['handbag', 'leather', 'accessories'],
    isFeatured: false,
  },

  {
    name: "Men's Casual Polo Shirt",
    description: 'Comfortable cotton polo shirt for everyday wear',
    price: 65.0,
    stock: 50,
    sku: 'MEN-POL-001',
    tags: ['polo', 'casual', 'mens'],
    isFeatured: false,
  },
  {
    name: 'Leather Watch',
    description: 'Classic leather strap watch with Japanese movement',
    price: 180.0,
    compareAtPrice: 250.0,
    stock: 15,
    sku: 'MEN-WAT-001',
    tags: ['watch', 'leather', 'accessories'],
    isFeatured: true,
  },

  {
    name: 'HP Pavilion Laptop 15.6"',
    description:
      'Powerful laptop with Intel Core i5, 8GB RAM, 256GB SSD. Perfect for work and entertainment.',
    price: 2500.0,
    stock: 10,
    sku: 'COM-LAP-001',
    tags: ['laptop', 'hp', 'computer'],
    isFeatured: true,
    specifications: {
      Processor: 'Intel Core i5',
      RAM: '8GB',
      Storage: '256GB SSD',
      Display: '15.6" FHD',
    },
  },
  {
    name: 'Wireless Mouse and Keyboard Combo',
    description: 'Ergonomic wireless mouse and keyboard set',
    price: 85.0,
    stock: 30,
    sku: 'COM-ACC-001',
    tags: ['mouse', 'keyboard', 'wireless'],
    isFeatured: false,
  },

  {
    name: 'Wireless Earbuds Pro',
    description: 'Premium wireless earbuds with active noise cancellation',
    price: 200.0,
    compareAtPrice: 280.0,
    stock: 45,
    sku: 'MOB-EAR-001',
    tags: ['earbuds', 'wireless', 'audio'],
    isFeatured: true,
  },
  {
    name: 'Fast Charging Cable Set',
    description: 'Durable USB-C fast charging cables (3-pack)',
    price: 35.0,
    stock: 100,
    sku: 'MOB-CHA-001',
    tags: ['cable', 'charging', 'usb-c'],
    isFeatured: false,
  },

  {
    name: 'Electric Blender 1.5L',
    description: '500W blender with multiple speed settings',
    price: 150.0,
    stock: 20,
    sku: 'HOM-BLE-001',
    tags: ['blender', 'kitchen', 'appliance'],
    isFeatured: false,
  },
  {
    name: 'Non-Stick Cookware Set',
    description: '10-piece non-stick cookware set',
    price: 320.0,
    compareAtPrice: 400.0,
    stock: 15,
    sku: 'HOM-COO-001',
    tags: ['cookware', 'kitchen', 'non-stick'],
    isFeatured: true,
  },

  {
    name: 'Storage Container Set',
    description: 'BPA-free plastic storage containers (12-piece set)',
    price: 45.0,
    stock: 60,
    sku: 'HOU-STO-001',
    tags: ['storage', 'containers', 'organization'],
    isFeatured: false,
  },

  {
    name: 'Organic Shea Butter',
    description: 'Pure organic shea butter from Northern Ghana (500g)',
    price: 40.0,
    stock: 80,
    sku: 'PER-SHE-001',
    tags: ['shea butter', 'organic', 'skincare'],
    isFeatured: true,
  },
];

async function seedDatabase() {
  try {
    await connectDB();

    logger.info('Clearing existing data...');
    await Category.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});

    logger.info('Creating admin user...');
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@magnateks.store',
      password: 'Admin@123',
      role: 'admin',
      isVerified: true,
    });
    logger.info(`Admin user created: ${admin.email}`);

    logger.info('Creating categories...');
    const categoriesWithSlugs = categories.map((category) => ({
      ...category,
      slug: slugify(category.name),
    }));
    const createdCategories = await Category.insertMany(categoriesWithSlugs);
    logger.info(`${createdCategories.length} categories created`);

    logger.info('Creating sample products...');
    const categoryMap = new Map(createdCategories.map((cat) => [cat.name, cat._id]));

    const productsWithCategories = sampleProducts.map((product, index) => {
      let categoryName = '';

      if (index < 2) categoryName = "Ladies' Fashion & Accessories";
      else if (index < 4) categoryName = "Men's Fashion & Accessories";
      else if (index < 6) categoryName = 'Computers, Laptops & Accessories';
      else if (index < 8) categoryName = 'Mobile & Electronic Accessories';
      else if (index < 10) categoryName = 'Home & Kitchen Appliances';
      else if (index < 11) categoryName = 'Household Essentials';
      else categoryName = 'Personal Care Products';

      return {
        ...product,
        slug: slugify(product.name),
        category: categoryMap.get(categoryName),
        images: [
          {
            url: `https://via.placeholder.com/800x800?text=${encodeURIComponent(product.name)}`,
            publicId: `sample-${product.sku}`,
            alt: product.name,
          },
        ],
      };
    });

    const createdProducts = await Product.insertMany(productsWithCategories);
    logger.info(`${createdProducts.length} products created`);

    logger.info('Database seeded successfully!');
    logger.info('\n=== Seed Summary ===');
    logger.info(`Categories: ${createdCategories.length}`);
    logger.info(`Products: ${createdProducts.length}`);
    logger.info(`Admin Email: ${admin.email}`);
    logger.info('Admin Password: Admin@123 (change this immediately!)');
    logger.info('==================\n');

    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
