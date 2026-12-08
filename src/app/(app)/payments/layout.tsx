import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Payments',
  description: 'Track and record multi-channel payment settlements including partial payments across Card, UPI, Bank Transfer, and Cash.',
};

export default function PaymentsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
