'use client';

import { Banknote, CreditCard, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { PAYMENT_METHOD_LABELS, PAYMENT_METHODS, type PaymentMethod } from '@/lib/constants';

interface PaymentMethodsProps {
  onSelect: (method: PaymentMethod) => void;
  onBack: () => void;
  selectedMethod?: PaymentMethod;
}

const paymentOptions: Array<{
  id: PaymentMethod;
  name: string;
  description: string;
  icon: typeof Smartphone;
  color: string;
  bgColor: string;
}> = [
  {
    id: PAYMENT_METHODS.MTN_MOMO,
    name: PAYMENT_METHOD_LABELS[PAYMENT_METHODS.MTN_MOMO],
    description: 'Pay securely with your MTN Mobile Money',
    icon: Smartphone,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
  },
  {
    id: PAYMENT_METHODS.VODAFONE_CASH,
    name: PAYMENT_METHOD_LABELS[PAYMENT_METHODS.VODAFONE_CASH],
    description: 'Pay securely with Vodafone Cash',
    icon: Smartphone,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
  },
  {
    id: PAYMENT_METHODS.AIRTEL_TIGO,
    name: PAYMENT_METHOD_LABELS[PAYMENT_METHODS.AIRTEL_TIGO],
    description: 'Pay securely with AirtelTigo Money',
    icon: Smartphone,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
  {
    id: PAYMENT_METHODS.CARD,
    name: PAYMENT_METHOD_LABELS[PAYMENT_METHODS.CARD],
    description: 'Pay with Visa, Mastercard, or Verve',
    icon: CreditCard,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
  },
  {
    id: PAYMENT_METHODS.COD,
    name: PAYMENT_METHOD_LABELS[PAYMENT_METHODS.COD],
    description: 'Pay when your order is delivered',
    icon: Banknote,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
  },
];

export function PaymentMethods({ onSelect, onBack, selectedMethod }: PaymentMethodsProps) {
  const [selected, setSelected] = useState<PaymentMethod | ''>(selectedMethod || '');

  const handleContinue = () => {
    if (selected) {
      onSelect(selected);
    }
  };

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-gray-900">Payment Method</h2>

      <div className="space-y-4">
        {paymentOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = selected === option.id;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setSelected(option.id)}
              className={`w-full rounded-lg border-2 p-4 text-left transition-all ${
                isSelected
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`rounded-lg ${option.bgColor} p-3`}>
                  <Icon className={`h-6 w-6 ${option.color}`} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{option.name}</h3>
                  <p className="text-sm text-gray-600">{option.description}</p>
                </div>
                <div
                  className={`h-5 w-5 rounded-full border-2 ${
                    isSelected ? 'border-primary-500 bg-primary-500' : 'border-gray-300'
                  }`}
                >
                  {isSelected && (
                    <div className="flex h-full items-center justify-center">
                      <div className="h-2 w-2 rounded-full bg-white" />
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="rounded-md border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleContinue}
          disabled={!selected}
          className="rounded-md bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continue to Review
        </button>
      </div>
    </div>
  );
}

export default PaymentMethods;
