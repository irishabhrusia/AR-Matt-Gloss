'use client';

import React from 'react';
import Link from 'next/link';
import { usePageSettings } from '@/hooks/usePageSettings';

export function MobileBottomBar() {
  const { company, rawSettings } = usePageSettings('footer', {});
  const phone = rawSettings?.footer?.phone1 || company?.phone1 || '07309092376';

  return (
    <div className="mb" suppressHydrationWarning>
      <a className="btn" href={`tel:${String(phone).replace(/\s+/g, '')}`} title={`Call us on ${phone}`}>Call now</a>
      <Link className="btn p" href="/contact" title="Get a free quote">Free quote</Link>
    </div>
  );
}
