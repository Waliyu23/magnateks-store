'use client';

import Image from 'next/image';
import { useState } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
  quality?: number;
}

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  className = '',
  fill = false,
  priority = false,
  sizes,
  quality = 75,
}: OptimizedImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const fallbackSrc = '/images/logo.svg';

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
        <span className="text-sm text-gray-400">Image unavailable</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={src || fallbackSrc}
        alt={alt}
        width={fill ? undefined : (width ?? 800)}
        height={fill ? undefined : (height ?? 800)}
        fill={fill}
        quality={quality}
        priority={priority}
        sizes={sizes}
        className={`duration-300 ease-in-out ${isLoading ? 'scale-110 blur-sm' : 'scale-100 blur-0'} ${
          fill ? 'object-cover' : ''
        }`}
        onLoad={() => setIsLoading(false)}
        onError={() => setError(true)}
        loading={priority ? 'eager' : 'lazy'}
      />
      {isLoading && <div className="absolute inset-0 animate-pulse bg-gray-200" />}
    </div>
  );
}

export default OptimizedImage;
