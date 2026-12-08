import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Customers',
  description: 'Manage customer accounts, billing addresses, lifetime spend, active subscriptions, and safe archival.',
};

export default function CustomersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
