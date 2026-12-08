import type { MetadataRoute } from 'next';
import { getBaseUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();
  const lastModified = new Date();

  const routes = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' as const },
    { path: '/dashboard', priority: 0.9, changeFrequency: 'daily' as const },
    { path: '/customers', priority: 0.8, changeFrequency: 'daily' as const },
    { path: '/products', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/subscriptions', priority: 0.8, changeFrequency: 'daily' as const },
    { path: '/invoices', priority: 0.8, changeFrequency: 'daily' as const },
    { path: '/payments', priority: 0.8, changeFrequency: 'daily' as const },
    { path: '/analytics', priority: 0.8, changeFrequency: 'daily' as const },
    { path: '/settings', priority: 0.5, changeFrequency: 'monthly' as const },
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
