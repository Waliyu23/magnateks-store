import { Request, Response } from 'express';
import { Types } from 'mongoose';
import Cart, { ICartItem } from '../models/Cart';
import Product from '../models/Product';
import { asyncHandler } from '../middleware/error.middleware';

interface CartSummary {
  itemCount: number;
  subtotal: number;
}

type PopulatedCartItem = ICartItem & {
  product?: {
    price?: number;
  };
};

const getItemVariantSku = (item: ICartItem): string | undefined => item.variant?.sku;

const itemMatches = (item: ICartItem, productId: string, variantSku?: string): boolean => {
  const sameProduct = String(item.product) === productId;
  if (!sameProduct) return false;

  if (!variantSku) {
    return !item.variant?.sku;
  }

  return getItemVariantSku(item) === variantSku;
};

const summarizeCart = (items: PopulatedCartItem[]): CartSummary => {
  return items.reduce(
    (acc, item) => {
      const productPrice = Number(item.product?.price || 0);
      const quantity = Number(item.quantity || 0);
      return {
        itemCount: acc.itemCount + quantity,
        subtotal: acc.subtotal + productPrice * quantity,
      };
    },
    { itemCount: 0, subtotal: 0 }
  );
};

const loadCart = async (userId: string) => {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await cart.populate('items.product');
  }
  return cart;
};

export const getCart = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const cart = await loadCart(String(req.user._id));
  const summary = summarizeCart(cart.items as unknown as PopulatedCartItem[]);

  res.json({
    success: true,
    data: {
      items: cart.items,
      ...summary,
    },
  });
});

export const addToCart = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const { productId, quantity = 1, variant } = req.body as {
    productId?: string;
    quantity?: number;
    variant?: ICartItem['variant'];
  };

  if (!productId || !Types.ObjectId.isValid(productId)) {
    res.status(400).json({ success: false, message: 'Valid productId is required' });
    return;
  }

  if (!quantity || quantity < 1) {
    res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    return;
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404).json({ success: false, message: 'Product not found' });
    return;
  }

  const cart = await loadCart(String(req.user._id));
  const variantSku = variant?.sku;

  const existingItem = cart.items.find((item) => itemMatches(item, productId, variantSku));

  if (existingItem) {
    const nextQuantity = existingItem.quantity + quantity;
    if (nextQuantity > product.stock) {
      res.status(400).json({
        success: false,
        message: `Only ${product.stock} item(s) in stock for ${product.name}`,
      });
      return;
    }

    existingItem.quantity = nextQuantity;
  } else {
    if (quantity > product.stock) {
      res.status(400).json({
        success: false,
        message: `Only ${product.stock} item(s) in stock for ${product.name}`,
      });
      return;
    }

    cart.items.push({
      product: new Types.ObjectId(productId),
      quantity,
      variant,
    });
  }

  await cart.save();
  await cart.populate('items.product');

  const summary = summarizeCart(cart.items as unknown as PopulatedCartItem[]);

  res.status(201).json({
    success: true,
    message: 'Item added to cart',
    data: {
      items: cart.items,
      ...summary,
    },
  });
});

export const updateCartItem = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const productId = String(req.params.productId);
  const { quantity, variantSku } = req.body as {
    quantity?: number;
    variantSku?: string;
  };

  if (!Types.ObjectId.isValid(productId)) {
    res.status(400).json({ success: false, message: 'Invalid product id' });
    return;
  }

  if (quantity === undefined || quantity < 0) {
    res.status(400).json({ success: false, message: 'Valid quantity is required' });
    return;
  }

  const cart = await loadCart(String(req.user._id));
  const index = cart.items.findIndex((item) => itemMatches(item, productId, variantSku));

  if (index === -1) {
    res.status(404).json({ success: false, message: 'Cart item not found' });
    return;
  }

  if (quantity === 0) {
    cart.items.splice(index, 1);
  } else {
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    if (quantity > product.stock) {
      res.status(400).json({
        success: false,
        message: `Only ${product.stock} item(s) in stock for ${product.name}`,
      });
      return;
    }

    cart.items[index].quantity = quantity;
  }

  await cart.save();
  await cart.populate('items.product');

  const summary = summarizeCart(cart.items as unknown as PopulatedCartItem[]);

  res.json({
    success: true,
    message: 'Cart updated',
    data: {
      items: cart.items,
      ...summary,
    },
  });
});

export const removeCartItem = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const productId = String(req.params.productId);
  const variantSku = (req.query.variantSku as string | undefined) || undefined;

  if (!Types.ObjectId.isValid(productId)) {
    res.status(400).json({ success: false, message: 'Invalid product id' });
    return;
  }

  const cart = await loadCart(String(req.user._id));
  const originalLength = cart.items.length;

  cart.items = cart.items.filter((item) => !itemMatches(item, productId, variantSku));

  if (cart.items.length === originalLength) {
    res.status(404).json({ success: false, message: 'Cart item not found' });
    return;
  }

  await cart.save();
  await cart.populate('items.product');

  const summary = summarizeCart(cart.items as unknown as PopulatedCartItem[]);

  res.json({
    success: true,
    message: 'Item removed from cart',
    data: {
      items: cart.items,
      ...summary,
    },
  });
});

export const clearCart = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const cart = await loadCart(String(req.user._id));
  cart.items = [];
  await cart.save();

  res.json({
    success: true,
    message: 'Cart cleared successfully',
    data: {
      items: [],
      itemCount: 0,
      subtotal: 0,
    },
  });
});

export default {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
