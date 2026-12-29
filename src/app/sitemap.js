import fs from 'node:fs';
import path from 'node:path';
import { SERVICES } from '@/data/servicesData';

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://ar-mattandgloss-decorators.com'
).replace(/\/+$/, '');

function getExtraServiceSlugs() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'services.json');
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && item.slug && item.active !== false)
      .map((item) => String(item.slug).trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export default function sitemap() {
  const lastModified = new Date();

  const staticRoutes = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/services', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/portfolio', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/testimonials', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.8 },
  ];

  const serviceSlugs = new Set([
    ...SERVICES.map((s) => s.slug).filter(Boolean),
    ...getExtraServiceSlugs(),
  ]);

  const serviceRoutes = Array.from(serviceSlugs).map((slug) => ({
    url: `${SITE_URL}/services/${slug}`,
    lastModified,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...serviceRoutes,
  ];
}
