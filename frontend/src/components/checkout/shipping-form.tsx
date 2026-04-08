'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import AddressDialog from '@/components/account/address-dialog';
import { GHANA_REGIONS } from '@/lib/constants';
import type { Address } from '@/types';

const shippingSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().regex(/^0[0-9]{9}$/, 'Invalid phone number (e.g. 0241234567)'),
  street: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  region: z.string().min(1, 'Please select a region'),
});

export type ShippingFormData = z.infer<typeof shippingSchema>;

interface ShippingFormProps {
  onSubmit: (data: ShippingFormData) => void;
  initialData?: ShippingFormData | null;
  addresses?: Address[];
  profileDefaults?: {
    fullName?: string;
    phone?: string;
  };
}

const getAddressKey = (address: Address): string => {
  return address._id || `${address.label}-${address.street}-${address.city}-${address.region}`;
};

const toShippingData = (address: Address, fullName: string, phone: string): ShippingFormData => ({
  fullName,
  phone,
  street: address.street,
  city: address.city,
  region: address.region,
});

export function ShippingForm({ onSubmit, initialData, addresses = [], profileDefaults }: ShippingFormProps) {
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  const savedAddresses = useMemo(() => addresses || [], [addresses]);

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<ShippingFormData>({
    resolver: zodResolver(shippingSchema),
    defaultValues: initialData || {
      fullName: profileDefaults?.fullName || '',
      phone: profileDefaults?.phone || '',
      street: '',
      city: '',
      region: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset(initialData);
      return;
    }

    const currentValues = getValues();
    reset({
      ...currentValues,
      fullName: currentValues.fullName || profileDefaults?.fullName || '',
      phone: currentValues.phone || profileDefaults?.phone || '',
    });
  }, [getValues, initialData, profileDefaults?.fullName, profileDefaults?.phone, reset]);

  useEffect(() => {
    if (savedAddresses.length === 0) {
      setSelectedAddressId(null);
      return;
    }

    const hasSelectedAddress =
      selectedAddressId && savedAddresses.some((address) => getAddressKey(address) === selectedAddressId);
    if (hasSelectedAddress) {
      return;
    }

    const currentValues = getValues();
    const matchingAddress = savedAddresses.find(
      (address) =>
        address.street === currentValues.street &&
        address.city === currentValues.city &&
        address.region === currentValues.region
    );

    const fallbackAddress =
      matchingAddress || savedAddresses.find((address) => address.isDefault) || savedAddresses[0];
    if (!fallbackAddress) return;

    setSelectedAddressId(getAddressKey(fallbackAddress));

    if (!currentValues.street && !currentValues.city && !currentValues.region) {
      reset(
        toShippingData(
          fallbackAddress,
          currentValues.fullName || profileDefaults?.fullName || '',
          currentValues.phone || profileDefaults?.phone || ''
        )
      );
    }
  }, [
    getValues,
    profileDefaults?.fullName,
    profileDefaults?.phone,
    reset,
    savedAddresses,
    selectedAddressId,
  ]);

  const handleAddressSelect = (address: Address) => {
    const currentValues = getValues();
    reset(
      toShippingData(
        address,
        currentValues.fullName || profileDefaults?.fullName || '',
        currentValues.phone || profileDefaults?.phone || ''
      )
    );
    setSelectedAddressId(getAddressKey(address));
  };

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-gray-900">Shipping Information</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {savedAddresses.length > 0 && (
          <div className="rounded-lg border border-gray-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">Saved Addresses</h3>
              <button
                type="button"
                onClick={() => setIsAddressDialogOpen(true)}
                className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                <Plus className="h-4 w-4" />
                Add New
              </button>
            </div>

            <div className="space-y-2">
              {savedAddresses.map((address) => {
                const addressKey = getAddressKey(address);
                const isSelected = selectedAddressId === addressKey;

                return (
                  <button
                    key={addressKey}
                    type="button"
                    onClick={() => handleAddressSelect(address)}
                    className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 bg-white hover:border-primary-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-600" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900">{address.label}</p>
                          <p className="text-sm text-gray-600">
                            {address.street}, {address.city}, {address.region}
                          </p>
                        </div>
                      </div>
                      {address.isDefault && (
                        <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-semibold text-primary-700">
                          Default
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {savedAddresses.length === 0 && (
          <div className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-600">
            No saved addresses yet. Add one now for faster checkout.
            <button
              type="button"
              onClick={() => setIsAddressDialogOpen(true)}
              className="ml-2 inline-flex items-center gap-1 font-medium text-primary-600 hover:text-primary-700"
            >
              <Plus className="h-4 w-4" />
              Add Address
            </button>
          </div>
        )}

        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            {...register('fullName')}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500"
          />
          {errors.fullName && <p className="mt-1 text-sm text-red-600">{errors.fullName.message}</p>}
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            placeholder="0241234567"
            {...register('phone')}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500"
          />
          {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
        </div>

        <div>
          <label htmlFor="street" className="block text-sm font-medium text-gray-700">
            Street Address <span className="text-red-500">*</span>
          </label>
          <input
            id="street"
            type="text"
            {...register('street')}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500"
          />
          {errors.street && <p className="mt-1 text-sm text-red-600">{errors.street.message}</p>}
        </div>

        <div>
          <label htmlFor="city" className="block text-sm font-medium text-gray-700">
            City <span className="text-red-500">*</span>
          </label>
          <input
            id="city"
            type="text"
            {...register('city')}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500"
          />
          {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city.message}</p>}
        </div>

        <div>
          <label htmlFor="region" className="block text-sm font-medium text-gray-700">
            Region <span className="text-red-500">*</span>
          </label>
          <select
            id="region"
            {...register('region')}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500"
          >
            <option value="">Select Region</option>
            {GHANA_REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
          {errors.region && <p className="mt-1 text-sm text-red-600">{errors.region.message}</p>}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-md bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            Continue to Payment
          </button>
        </div>
      </form>

      <AddressDialog
        isOpen={isAddressDialogOpen}
        onClose={() => setIsAddressDialogOpen(false)}
        address={null}
      />
    </div>
  );
}

export default ShippingForm;
