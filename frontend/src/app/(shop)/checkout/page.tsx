'use client';

import { CheckCircle2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import CheckoutForm from '@/components/checkout/checkout-form';
import OrderSummary from '@/components/checkout/order-summary';
import PaymentMethods from '@/components/checkout/payment-methods';
import ShippingForm, { type ShippingFormData } from '@/components/checkout/shipping-form';
import { authApi } from '@/lib/api/auth';
import { type PaymentMethod } from '@/lib/constants';
import { useAuthStore } from '@/store/auth-store';
import { useCartStore } from '@/store/cart-store';

type CheckoutStep = 'shipping' | 'payment' | 'review';

export default function CheckoutPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const items = useCartStore((state) => state.items);

  const [mounted, setMounted] = useState(false);
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('shipping');
  const [shippingData, setShippingData] = useState<ShippingFormData | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);

  const { data: meResponse } = useQuery({
    queryKey: ['me', 'checkout'],
    queryFn: () => authApi.getMe(),
    enabled: Boolean(user),
  });

  const resolvedUser = meResponse?.data ?? user;

  const defaultAddress = useMemo(() => {
    const addresses = resolvedUser?.addresses || [];
    return addresses.find((address) => address.isDefault) || addresses[0] || null;
  }, [resolvedUser?.addresses]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    if (!user) {
      router.push('/login?redirect=/checkout');
      return;
    }

    if (items.length === 0) {
      router.push('/cart');
    }
  }, [items.length, mounted, router, user]);

  useEffect(() => {
    if (shippingData || !resolvedUser || !defaultAddress) {
      return;
    }

    const autoShippingData: ShippingFormData = {
      fullName: `${resolvedUser.firstName} ${resolvedUser.lastName}`.trim(),
      phone: resolvedUser.phone || '',
      street: defaultAddress.street,
      city: defaultAddress.city,
      region: defaultAddress.region,
    };

    setShippingData(autoShippingData);
  }, [defaultAddress, resolvedUser, shippingData]);

  const steps: Array<{ id: CheckoutStep; name: string }> = [
    { id: 'shipping', name: 'Shipping' },
    { id: 'payment', name: 'Payment' },
    { id: 'review', name: 'Review' },
  ];

  const currentStepIndex = steps.findIndex((step) => step.id === currentStep);

  const handleShippingSubmit = (data: ShippingFormData) => {
    setShippingData(data);
    setCurrentStep('payment');
  };

  const handlePaymentSelect = (method: PaymentMethod) => {
    setPaymentMethod(method);
    setCurrentStep('review');
  };

  if (!mounted || !user || items.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <nav aria-label="Progress">
            <ol className="flex items-center justify-center space-x-5">
              {steps.map((step, index) => (
                <li key={step.id} className="relative flex items-center">
                  {index !== 0 && (
                    <div className="absolute left-0 top-1/2 -ml-10 hidden h-0.5 w-10 -translate-y-1/2 bg-gray-300 sm:block">
                      <div
                        className={`h-full bg-primary-500 transition-all ${
                          currentStepIndex > index ? 'w-full' : 'w-0'
                        }`}
                      />
                    </div>
                  )}

                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                      currentStepIndex >= index
                        ? 'border-primary-500 bg-primary-500 text-white'
                        : 'border-gray-300 bg-white text-gray-500'
                    }`}
                  >
                    {currentStepIndex > index ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : (
                      <span className="text-sm font-semibold">{index + 1}</span>
                    )}
                  </div>
                  <span className="ml-3 hidden text-sm font-medium text-gray-900 sm:block">
                    {step.name}
                  </span>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-lg bg-white p-6 shadow-sm">
              {currentStep === 'shipping' && (
                <ShippingForm
                  onSubmit={handleShippingSubmit}
                  initialData={shippingData}
                  addresses={resolvedUser?.addresses}
                  profileDefaults={{
                    fullName: `${resolvedUser?.firstName || ''} ${resolvedUser?.lastName || ''}`.trim(),
                    phone: resolvedUser?.phone || '',
                  }}
                />
              )}

              {currentStep === 'payment' && (
                <PaymentMethods
                  onSelect={handlePaymentSelect}
                  onBack={() => setCurrentStep('shipping')}
                  selectedMethod={paymentMethod || undefined}
                />
              )}

              {currentStep === 'review' && shippingData && paymentMethod && (
                <CheckoutForm
                  shippingData={shippingData}
                  paymentMethod={paymentMethod}
                  onBack={() => setCurrentStep('payment')}
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <OrderSummary region={shippingData?.region} />
          </div>
        </div>
      </div>
    </div>
  );
}
