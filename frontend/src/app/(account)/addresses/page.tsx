'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Check, Edit, MapPin, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import AddressDialog from '@/components/account/address-dialog';
import { authApi } from '@/lib/api/auth';
import type { Address } from '@/types';

export default function AddressesPage() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const { data: meResponse } = useQuery({
    queryKey: ['me'],
    queryFn: () => authApi.getMe(),
  });

  const addresses = meResponse?.data?.addresses ?? [];

  const deleteAddressMutation = useMutation({
    mutationFn: async (addressId: string) => authApi.deleteAddress(addressId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      toast.success('Address deleted successfully');
    },
    onError: (error: unknown) => {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || 'Failed to delete address');
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (addressId: string) => authApi.setDefaultAddress(addressId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      toast.success('Default address updated');
    },
    onError: (error: unknown) => {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || 'Failed to update default address');
    },
  });

  const handleAddNew = () => {
    setEditingAddress(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setIsDialogOpen(true);
  };

  const handleDelete = (addressId: string) => {
    if (confirm('Are you sure you want to delete this address?')) {
      deleteAddressMutation.mutate(addressId);
    }
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Delivery Addresses</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage your saved delivery addresses for faster checkout
          </p>
        </div>
        <button
          onClick={handleAddNew}
          className="flex items-center gap-2 rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
        >
          <Plus className="h-4 w-4" />
          Add Address
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center">
          <MapPin className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-semibold text-gray-900">No addresses saved</h3>
          <p className="mt-2 text-sm text-gray-600">
            Add a delivery address to speed up your checkout process
          </p>
          <button
            onClick={handleAddNew}
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
          >
            <Plus className="h-4 w-4" />
            Add Your First Address
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <article
              key={address._id}
              className={`relative rounded-lg border-2 p-6 ${
                address.isDefault ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
              }`}
            >
              {address.isDefault && (
                <div className="absolute right-4 top-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary-500 px-2 py-1 text-xs font-semibold text-white">
                    <Check className="h-3 w-3" />
                    Default
                  </span>
                </div>
              )}

              <div className="mb-4">
                <h3 className="font-semibold text-gray-900">{address.label}</h3>
                <div className="mt-2 space-y-1 text-sm text-gray-600">
                  <p>{address.street}</p>
                  <p>
                    {address.city}, {address.region}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!address.isDefault && address._id && (
                  <button
                    onClick={() => setDefaultMutation.mutate(address._id!)}
                    className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Set as Default
                  </button>
                )}
                <button
                  onClick={() => handleEdit(address)}
                  className="rounded-md border border-gray-300 p-1.5 text-gray-700 hover:bg-gray-50"
                >
                  <Edit className="h-4 w-4" />
                </button>
                {address._id && (
                  <button
                    onClick={() => handleDelete(address._id!)}
                    disabled={address.isDefault}
                    className="rounded-md border border-gray-300 p-1.5 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <AddressDialog
        isOpen={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false);
          setEditingAddress(null);
        }}
        address={editingAddress}
      />
    </div>
  );
}
