import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create a free Billora workspace account for billing, subscriptions, PDF invoicing, and payment tracking.',
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
