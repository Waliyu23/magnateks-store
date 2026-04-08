'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { BadgeCheck, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import apiClient from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';
import { ReviewForm } from './review-form';
import { StarRating } from './star-rating';

interface ReviewUser {
  _id: string;
  firstName: string;
  lastName: string;
}

interface ProductReviewItem {
  _id: string;
  rating: number;
  title?: string;
  comment: string;
  isVerifiedPurchase: boolean;
  helpful: number;
  createdAt: string;
  user?: ReviewUser;
}

interface ProductReviewResponse {
  success: boolean;
  data: {
    reviews: ProductReviewItem[];
    ratingBreakdown: Record<'1' | '2' | '3' | '4' | '5', number>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

interface ProductReviewsProps {
  productId: string;
}

export function ProductReviews({ productId }: ProductReviewsProps) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['reviews', productId, selectedRating],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedRating) params.append('rating', String(selectedRating));
      const response = await apiClient.get<ProductReviewResponse>(
        `/reviews/products/${productId}?${params.toString()}`
      );
      return response.data.data;
    },
  });

  const helpfulMutation = useMutation({
    mutationFn: async (reviewId: string) => {
      await apiClient.put(`/reviews/${reviewId}/helpful`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
    },
    onError: (error: unknown) => {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || 'Failed to mark review as helpful');
    },
  });

  const reviews = data?.reviews || [];
  const ratingBreakdown = data?.ratingBreakdown || { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };

  const totalReviews = Object.values(ratingBreakdown).reduce((sum, count) => sum + count, 0);
  const averageRating =
    totalReviews > 0
      ? Object.entries(ratingBreakdown).reduce((sum, [rating, count]) => sum + Number(rating) * count, 0) /
        totalReviews
      : 0;

  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-xl font-bold text-gray-900">Customer Reviews</h2>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="text-center">
            <div className="mb-2 text-4xl font-bold text-gray-900">{averageRating.toFixed(1)}</div>
            <StarRating rating={averageRating} size="lg" />
            <p className="mt-2 text-sm text-gray-600">{totalReviews} reviews</p>
          </div>

          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = ratingBreakdown[String(rating) as keyof typeof ratingBreakdown] || 0;
              const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
              return (
                <button
                  key={rating}
                  onClick={() => setSelectedRating(selectedRating === rating ? null : rating)}
                  className={`flex w-full items-center gap-2 rounded-md p-2 text-left transition-colors ${
                    selectedRating === rating ? 'bg-primary-50' : 'hover:bg-gray-50'
                  }`}
                >
                  <span className="text-sm font-medium text-gray-700">{rating}</span>
                  <StarRating rating={rating} size="sm" />
                  <div className="flex-1">
                    <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                      <div className="h-full bg-yellow-400" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                  <span className="text-sm text-gray-600">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {isAuthenticated && (
          <div className="mt-6 border-t border-gray-200 pt-6">
            <button
              onClick={() => setShowReviewForm((prev) => !prev)}
              className="w-full rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
            >
              {showReviewForm ? 'Cancel' : 'Write a Review'}
            </button>
          </div>
        )}
      </section>

      {showReviewForm && isAuthenticated && (
        <ReviewForm productId={productId} onSuccess={() => setShowReviewForm(false)} />
      )}

      <section className="space-y-4">
        {isLoading && (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary-500" />
          </div>
        )}

        {!isLoading && reviews.length === 0 && (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
            <p className="text-gray-600">
              {selectedRating
                ? `No ${selectedRating}-star reviews yet`
                : 'No reviews yet. Be the first to review this product.'}
            </p>
          </div>
        )}

        {!isLoading &&
          reviews.map((review) => (
            <article key={review._id} className="rounded-lg border border-gray-200 bg-white p-6">
              <div className="flex items-start justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <StarRating rating={review.rating} size="sm" />
                    {review.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                        <BadgeCheck className="h-3 w-3" />
                        Verified Purchase
                      </span>
                    )}
                  </div>

                  {review.title && <h4 className="mt-2 font-semibold text-gray-900">{review.title}</h4>}

                  <p className="mt-2 text-sm text-gray-600">{review.comment}</p>

                  <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                    <span>
                      {review.user?.firstName} {review.user?.lastName?.[0]}.
                    </span>
                    <span>•</span>
                    <span>{new Date(review.createdAt).toLocaleDateString('en-GH')}</span>
                  </div>
                </div>

                {isAuthenticated && (
                  <button
                    onClick={() => helpfulMutation.mutate(review._id)}
                    className="flex items-center gap-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    Helpful ({review.helpful})
                  </button>
                )}
              </div>
            </article>
          ))}
      </section>
    </div>
  );
}

export default ProductReviews;
