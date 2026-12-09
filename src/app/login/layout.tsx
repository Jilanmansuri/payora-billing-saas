import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your Billora workspace to manage customers, subscriptions, invoices, and MRR analytics.',
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
