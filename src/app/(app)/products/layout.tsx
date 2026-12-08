import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Products & Plans',
  description: 'Configure SaaS product catalog and multi-currency pricing plans across monthly, yearly, and one-time intervals.',
};

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
