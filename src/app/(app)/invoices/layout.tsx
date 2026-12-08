import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Invoices',
  description: 'Create itemized invoices with discounts and tax, audit overdue balances, and download vector PDFs.',
};

export default function InvoicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
