import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Subscriptions',
  description: 'Manage active, paused, and cancelled subscriptions with plan upgrades, renewals, and lifecycle history.',
};

export default function SubscriptionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
