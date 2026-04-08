'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import apiClient from '@/lib/api-client';
import { StarRating } from './star-rating';

const reviewSchema = z.object({
  rating: z.number().min(1, 'Please select a rating').max(5),
  title: z.preprocess(
    (value) => (typeof value === 'string' && value.trim().length === 0 ? undefined : value),
    z.string().min(3, 'Title must be at least 3 characters').optional()
  ),
  comment: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() : value),
    z.string().max(1000, 'Review is too long').optional()
  ),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

interface ReviewPayload {
  rating: number;
  title?: string;
  comment: string;
}

interface CreateReviewResponse {
  success: boolean;
  message?: string;
}

interface ReviewFormProps {
  productId: string;
  onSuccess?: () => void;
}

export function ReviewForm({ productId, onSuccess }: ReviewFormProps) {
  const queryClient = useQueryClient();

  const {
    register,
    setValue,
    setError,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      title: '',
      comment: '',
    },
  });

  const rating = watch('rating');

  const createReviewMutation = useMutation({
    mutationFn: async (data: ReviewPayload) => {
      const response = await apiClient.post<CreateReviewResponse>(`/reviews/products/${productId}`, data);
      return response.data;
    },
    onSuccess: (response) => {
      reset();
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      toast.success(response.message || 'Review submitted successfully.');
      onSuccess?.();
    },
    onError: (error: unknown) => {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || 'Failed to submit review');
    },
  });

  const onSubmit = (data: ReviewFormData) => {
    const normalizedComment = data.comment ? data.comment.trim() : '';

    if (normalizedComment.length > 0 && normalizedComment.length < 10) {
      setError('comment', {
        type: 'manual',
        message: 'Review must be at least 10 characters',
      });
      return;
    }

    const payload: ReviewPayload = {
      rating: data.rating,
      comment: normalizedComment || `Rated ${data.rating}/5.`,
      ...(data.title ? { title: data.title } : {}),
    };

    createReviewMutation.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 rounded-lg border border-gray-200 bg-white p-6">
      <h3 className="text-lg font-semibold text-gray-900">Write a Review</h3>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">Rating</label>
        <StarRating
          rating={rating}
          interactive
          onChange={(value) => setValue('rating', value, { shouldValidate: true })}
          size="lg"
        />
        {errors.rating && <p className="mt-1 text-sm text-red-600">{errors.rating.message}</p>}
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Review Title (Optional)
        </label>
        <input
          id="title"
          type="text"
          placeholder="Summarize your experience"
          {...register('title')}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500"
        />
        {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
      </div>

      <div>
        <label htmlFor="comment" className="block text-sm font-medium text-gray-700">
          Your Review (Optional)
        </label>
        <textarea
          id="comment"
          rows={4}
          placeholder="Share your experience with this product (optional)"
          {...register('comment')}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500"
        />
        {errors.comment && <p className="mt-1 text-sm text-red-600">{errors.comment.message}</p>}
      </div>

      <button
        type="submit"
        disabled={createReviewMutation.isPending}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-primary-500 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-50"
      >
        {createReviewMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        Submit Review
      </button>
    </form>
  );
}

export default ReviewForm;
