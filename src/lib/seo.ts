export function getBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured && configured.startsWith('http')) {
    return configured.replace(/\/+$/, '');
  }
  const prodUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodUrl) {
    return `https://${prodUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }
  return 'http://localhost:3000';
}

export const SITE_CONFIG = {
  name: 'Billora',
  shortName: 'Billora SaaS',
  tagline: 'Smart Billing. Simple Business.',
  title: 'Billora — Smart Billing & Subscription Management SaaS',
  description:
    'Enterprise-grade billing, subscription lifecycle management, automated invoicing with PDF exports, partial payment settlement, and real-time MRR analytics.',
  keywords: [
    'Billora',
    'Billing SaaS',
    'Subscription Management',
    'MRR Analytics',
    'Invoice Generator',
    'PDF Invoice',
    'Recurring Billing',
    'Revenue Analytics',
    'Payment Settlement',
    'Next.js SaaS',
    'MongoDB Billing Platform',
  ],
};
