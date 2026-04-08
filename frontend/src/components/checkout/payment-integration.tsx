'use client';

import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type PaymentGateway = 'paystack' | 'flutterwave';

interface GatewayOption {
  id: PaymentGateway;
  name: string;
  description: string;
}

const gatewayOptions: GatewayOption[] = [
  {
    id: 'paystack',
    name: 'Paystack',
    description: 'Reliable for card and Ghana mobile money payments.',
  },
  {
    id: 'flutterwave',
    name: 'Flutterwave',
    description: 'Alternative gateway with broad payment options.',
  },
];

interface PaymentIntegrationProps {
  value: PaymentGateway;
  onChange: (gateway: PaymentGateway) => void;
  className?: string;
}

export function PaymentIntegration({ value, onChange, className }: PaymentIntegrationProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {gatewayOptions.map((gateway) => {
        const selected = value === gateway.id;
        return (
          <button
            key={gateway.id}
            type="button"
            onClick={() => onChange(gateway.id)}
            className={cn(
              'flex w-full items-start justify-between rounded-lg border p-4 text-left transition-colors',
              selected
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            )}
          >
            <div>
              <p className="font-semibold text-gray-900">{gateway.name}</p>
              <p className="mt-1 text-sm text-gray-600">{gateway.description}</p>
            </div>
            {selected ? <CheckCircle2 className="h-5 w-5 text-primary-600" /> : null}
          </button>
        );
      })}
    </div>
  );
}

export default PaymentIntegration;
