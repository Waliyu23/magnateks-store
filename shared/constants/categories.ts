export const CATEGORIES = [
  "Ladies' Fashion & Accessories",
  "Men's Fashion & Accessories",
  'Computers, Laptops & Accessories',
  'Mobile & Electronic Accessories',
  'Home & Kitchen Appliances',
  'Household Essentials',
  'Personal Care Products',
] as const;

export type CategoryName = (typeof CATEGORIES)[number];
