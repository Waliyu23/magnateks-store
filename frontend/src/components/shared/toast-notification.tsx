'use client';

import toast, { type ToastOptions } from 'react-hot-toast';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastNotificationInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  options?: ToastOptions;
}

const defaultOptions: ToastOptions = {
  duration: 3500,
  position: 'top-right',
};

export const showToast = ({
  title,
  description,
  variant = 'info',
  options,
}: ToastNotificationInput) => {
  const message = description ? `${title}\n${description}` : title;
  const merged = { ...defaultOptions, ...(options || {}) };

  if (variant === 'success') return toast.success(message, merged);
  if (variant === 'error') return toast.error(message, merged);
  return toast(message, merged);
};

export function ToastNotification(input: ToastNotificationInput) {
  showToast(input);
  return null;
}

export default ToastNotification;
