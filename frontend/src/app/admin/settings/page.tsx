'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

interface AdminSettingsState {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  lowStockThreshold: number;
  orderAutoCancelDays: number;
}

const defaultSettings: AdminSettingsState = {
  storeName: 'Magnateks Store',
  supportEmail: 'support@magnateks.store',
  supportPhone: '+233 24 123 4567',
  currency: 'GHS',
  lowStockThreshold: 10,
  orderAutoCancelDays: 7,
};

const STORAGE_KEY = 'magnateks-admin-settings';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSettingsState>(defaultSettings);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    try {
      const parsed = JSON.parse(saved) as Partial<AdminSettingsState>;
      setSettings({ ...defaultSettings, ...parsed });
    } catch {
      setSettings(defaultSettings);
    }
  }, []);

  const updateField = <K extends keyof AdminSettingsState>(key: K, value: AdminSettingsState[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const saveSettings = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    toast.success('Settings saved');
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-600">Manage store-level operational settings.</p>
      </header>

      <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Store Information</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">Store Name</span>
            <input
              value={settings.storeName}
              onChange={(e) => updateField('storeName', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">Currency</span>
            <input
              value={settings.currency}
              onChange={(e) => updateField('currency', e.target.value.toUpperCase())}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">Support Email</span>
            <input
              value={settings.supportEmail}
              onChange={(e) => updateField('supportEmail', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">Support Phone</span>
            <input
              value={settings.supportPhone}
              onChange={(e) => updateField('supportPhone', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Operational Rules</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">Low Stock Threshold</span>
            <input
              type="number"
              min={1}
              value={settings.lowStockThreshold}
              onChange={(e) => updateField('lowStockThreshold', Number(e.target.value || 1))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">Auto-cancel Pending Orders (days)</span>
            <input
              type="number"
              min={1}
              value={settings.orderAutoCancelDays}
              onChange={(e) => updateField('orderAutoCancelDays', Number(e.target.value || 1))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={saveSettings}
          className="rounded-lg bg-primary-500 px-5 py-2.5 font-semibold text-white hover:bg-primary-600"
        >
          Save Settings
        </button>
      </div>
    </div>
  );
}
