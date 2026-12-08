import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Configure organization billing details, default currency, tax rate, invoice prefix, and demo dataset controls.',
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
