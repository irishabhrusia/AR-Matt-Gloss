'use client';

import { useState, useEffect } from 'react';

export const DEFAULT_COMPANY_INFO = {
  name: 'AR Matt & Gloss Decorators',
  phone1: '07309 092376',
  phone2: '02034 880652',
  email: 'contact@ar-mattandgloss-decorators.com',
  address: '23 Church Road, Richmond, Surrey TW9 2QA',
};

export function usePageSettings(pageKey, defaultData, subKey = null) {
  const [rawSettings, setRawSettings] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((res) => {
        const loaded = res?.settings || res?.data;
        if (active && res && res.success && loaded) {
          setRawSettings(loaded);
        }
      })
      .catch(() => {});

    const onMessage = (e) => {
      if (e.data && e.data.type === 'AR_ADMIN_SYNC' && e.data.settings) {
        setRawSettings(e.data.settings);
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      active = false;
      window.removeEventListener('message', onMessage);
    };
  }, []);

  const sectionData = rawSettings?.[pageKey] || {};
  const targetData = subKey ? (sectionData?.[subKey] || {}) : sectionData;
  const pageData = {
    ...defaultData,
    ...targetData,
  };

  const company = {
    ...DEFAULT_COMPANY_INFO,
    ...(rawSettings?.company || {}),
  };

  return { pageData, company, rawSettings };
}
