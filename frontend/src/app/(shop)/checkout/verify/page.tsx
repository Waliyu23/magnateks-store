'use client';

import { useMutation } from '@tanstack/react-query';
import { CheckCircle, Loader2, XCircle } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import apiClient from '@/lib/api-client';

type VerificationStatus = 'verifying' | 'success' | 'failed';

interface VerifyPaymentResponse {
  success: boolean;
  message?: string;
}

export default function VerifyPaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<VerificationStatus>('verifying');
  const [hasAttempted, setHasAttempted] = useState(false);

  const orderId = searchParams.get('order');
  const reference = searchParams.get('reference') || searchParams.get('tx_ref');
  const gateway = searchParams.get('gateway') || 'paystack';

  const canVerify = useMemo(() => Boolean(orderId && reference), [orderId, reference]);

  const verifyPaymentMutation = useMutation({
    mutationFn: async (): Promise<VerifyPaymentResponse> => {
      const response = await apiClient.post<VerifyPaymentResponse>(`/orders/${orderId}/verify-payment`, {
        reference,
        gateway,
      });
      return response.data;
    },
    onSuccess: () => {
      setStatus('success');
      setTimeout(() => {
        router.push(`/checkout/confirmation?order=${orderId}`);
      }, 2000);
    },
    onError: () => {
      setStatus('failed');
    },
  });

  useEffect(() => {
    if (hasAttempted) {
      return;
    }

    setHasAttempted(true);

    if (canVerify) {
      verifyPaymentMutation.mutate();
      return;
    }

    setStatus('failed');
  }, [canVerify, hasAttempted, verifyPaymentMutation]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 text-center shadow-lg">
        {status === 'verifying' && (
          <>
            <Loader2 className="mx-auto h-16 w-16 animate-spin text-primary-500" />
            <h2 className="mt-4 text-2xl font-bold text-gray-900">Verifying Payment</h2>
            <p className="mt-2 text-gray-600">Please wait while we confirm your payment...</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
            <h2 className="mt-4 text-2xl font-bold text-gray-900">Payment Successful</h2>
            <p className="mt-2 text-gray-600">Redirecting to order confirmation...</p>
          </>
        )}

        {status === 'failed' && (
          <>
            <XCircle className="mx-auto h-16 w-16 text-red-500" />
            <h2 className="mt-4 text-2xl font-bold text-gray-900">Payment Failed</h2>
            <p className="mt-2 text-gray-600">
              We could not verify your payment. Please try again.
            </p>
            <div className="mt-6 space-y-3">
              <button
                onClick={() => router.push('/checkout')}
                className="w-full rounded-md bg-primary-500 px-4 py-2 text-white hover:bg-primary-600"
              >
                Try Again
              </button>
              <button
                onClick={() => router.push('/orders')}
                className="w-full rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
              >
                View Orders
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
