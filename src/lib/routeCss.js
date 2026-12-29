export function getStylesheetForPath(pathname) {
  if (!pathname || pathname === '/' || pathname === '/index.html') {
    return '/assets/css/home.css';
  }

  const clean = pathname.replace(/\/$/, '').split('?')[0].split('#')[0];

  if (!clean || clean === '/') return '/assets/css/home.css';
  if (clean === '/services') return '/assets/css/services.css';
  if (clean === '/portfolio') return '/assets/css/portfolio.css';
  if (clean === '/testimonials') return '/assets/css/testimonials.css';
  if (clean === '/contact') return '/assets/css/contact.css';

  if (clean.includes('/services/interior-painting')) return '/assets/css/interior-painting.css';
  if (clean.includes('/services/exterior-painting')) return '/assets/css/exterior-painting.css';
  if (clean.includes('/services/limewash-specialist')) return '/assets/css/limewash-specialist.css';
  if (clean.includes('/services/decorative-finishes')) return '/assets/css/decorative-finishes.css';
  if (clean.includes('/services/spray-painting') || clean.includes('/services/cabinet-refinishing') || clean.includes('/services/spray-refinishing')) {
    return '/assets/css/spray-painting.css';
  }
  if (clean.includes('/services/commercial-painting')) return '/assets/css/commercial-painting.css';

  if (clean.startsWith('/services/')) {
    const slug = clean.split('/')[2];
    if (slug) return `/assets/css/${slug}.css`;
  }

  if (clean.startsWith('/admin')) {
    return '/assets/css/admin.css';
  }

  return '/assets/css/home.css';
}
