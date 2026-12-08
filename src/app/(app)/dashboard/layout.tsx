import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard Overview',
  description: 'Executive SaaS dashboard displaying real-time MRR, revenue trends, active subscriptions, and upcoming renewals.',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
