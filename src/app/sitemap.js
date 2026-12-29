import fs from 'node:fs';
import path from 'node:path';
import { SERVICES } from '@/data/servicesData';
import { connectToDatabase } from '@/lib/mongodb';
import Service from '@/lib/models/Service';

const SITE_URL = 'https://ar-mattandgloss-decorators.com';
const STATIC_LAST_MODIFIED = '2026-12-29';

function formatIsoDate(value) {
  if (!value) return STATIC_LAST_MODIFIED;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return STATIC_LAST_MODIFIED;
  return parsed.toISOString().split('T')[0];
}

const LEGACY_SLUG_MAP = {
  'cabinet-refinishing': 'spray-painting',
  'spray-refinishing': 'spray-painting',
};

function normalizeSlug(raw) {
  const slug = String(raw || '').trim();
  if (!slug) return '';
  return LEGACY_SLUG_MAP[slug] || slug;
}

function getLocalServicesMap() {
  const map = new Map();

  for (const service of SERVICES) {
    const slug = normalizeSlug(service?.slug);
    if (slug) {
      map.set(slug, STATIC_LAST_MODIFIED);
    }
  }

  try {
    const filePath = path.join(process.cwd(), 'data', 'services.json');
    if (!fs.existsSync(filePath)) return map;
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return map;

    for (const item of parsed) {
      if (item && item.slug && item.active !== false) {
        const slug = normalizeSlug(item.slug);
        if (slug) {
          map.set(slug, formatIsoDate(item.updatedAt));
        }
      }
    }
  } catch {
    // Keep static fallback entries if local JSON cannot be read
  }

  return map;
}

async function getServiceEntriesMap() {
  const servicesMap = getLocalServicesMap();

  if (!process.env.MONGODB_URI) {
    return servicesMap;
  }

  try {
    const queryWithTimeout = (async () => {
      const conn = await connectToDatabase();
      if (!conn) return [];
      return Service.find({ active: { $ne: false } })
        .select('slug updatedAt')
        .maxTimeMS(3000)
        .lean();
    })();

    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Sitemap MongoDB lookup timed out')), 3000)
    );

    const docs = await Promise.race([queryWithTimeout, timeout]);

    for (const doc of docs) {
      const slug = normalizeSlug(doc?.slug);
      if (slug) {
        servicesMap.set(slug, formatIsoDate(doc.updatedAt));
      }
    }
  } catch {
    // Fall back to static/local service dates if MongoDB is unreachable
  }

  return servicesMap;
}

export default async function sitemap() {
  const staticRoutes = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/services', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/portfolio', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/testimonials', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.8 },
  ];

  const servicesMap = await getServiceEntriesMap();

  const serviceRoutes = Array.from(servicesMap.entries()).map(([slug, lastModified]) => ({
    url: `${SITE_URL}/services/${slug}`,
    lastModified,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...serviceRoutes,
  ];
}
