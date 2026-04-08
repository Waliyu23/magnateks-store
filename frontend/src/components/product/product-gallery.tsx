'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { ProductImage } from '@/types';
import { cn } from '@/lib/utils';

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  className?: string;
}

export function ProductGallery({ images, productName, className }: ProductGalleryProps) {
  const [selected, setSelected] = useState(0);

  const selectedImage = images[selected];

  return (
    <div className={cn('space-y-3', className)}>
      <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
        {selectedImage ? (
          <Image src={selectedImage.url} alt={selectedImage.alt || productName} fill className="object-cover" />
        ) : null}
      </div>

      {images.length > 1 ? (
        <div className="grid grid-cols-4 gap-2">
          {images.map((image, index) => (
            <button
              key={`${image.publicId}-${index}`}
              type="button"
              onClick={() => setSelected(index)}
              className={cn(
                'relative aspect-square overflow-hidden rounded-md border-2',
                selected === index ? 'border-primary-500' : 'border-gray-200 hover:border-gray-300'
              )}
              aria-label={`View image ${index + 1}`}
            >
              <Image
                src={image.url}
                alt={image.alt || `${productName} ${index + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default ProductGallery;
