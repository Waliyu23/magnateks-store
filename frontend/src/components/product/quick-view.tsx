'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Product } from '@/types';
import ProductGallery from './product-gallery';
import ProductDetails from './product-details';

interface QuickViewProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickView({ product, open, onOpenChange }: QuickViewProps) {
  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Quick View</DialogTitle>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-2">
          <ProductGallery images={product.images} productName={product.name} />
          <ProductDetails product={product} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default QuickView;
