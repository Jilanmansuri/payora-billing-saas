import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Analytics',
  description: 'Deep SaaS analytics covering MRR, ARR, ARPU, payment success rates, and revenue trends across custom date ranges.',
};

export default function AnalyticsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
