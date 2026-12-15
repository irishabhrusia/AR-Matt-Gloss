'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import BrandLogo from './BrandLogo';

const DEFAULT_FOOTER = {
  calloutKicker: 'Free consultation',
  calloutHeadline: 'Walls finished with',
  calloutEm: 'craftsmanship.',
  subscribeLabel: 'Your email for a quote',
  aboutText:
    'Professional painters and decorators across Surrey, London and Greater London. We undertake jobs within Greater London areas and up to 30 miles outside M25.',
  logoUrl: '/assets/images/header-logo.jpg',
  servicesHeading: 'Services',
  servicesLinks: [
    { label: 'Interior Painting', href: '/services/interior-painting' },
    { label: 'Exterior Painting', href: '/services/exterior-painting' },
    { label: 'Limewash Specialist', href: '/services/limewash-specialist' },
    { label: 'Decorative Finishes', href: '/services/decorative-finishes' },
    { label: 'Spray Refinishing', href: '/services/cabinet-refinishing' },
    { label: 'Commercial Painting', href: '/services/commercial-painting' },
  ],
  contactHeading: 'Contact us',
  phone1: '07309 092376',
  phone2: '02034 880652',
  email: 'contact@ar-mattandgloss-decorators.com',
  address: '23 Church Road, Richmond, Surrey TW9 2QA',
  hoursHeading: 'Business hours',
  hoursWeekday: 'Monday to Friday: 8am – 5pm',
  hoursSaturday: 'Saturday: 8am – 5pm',
  hoursSunday: 'Sunday: on request',
  watermarkText: 'AR MATT & GLOSS',
  copyright: '© 2026 AR Matt & Gloss Decorators',
  bottomLocation: 'SURREY · LONDON · GREATER LONDON',
};

export function Footer() {
  const [data, setData] = useState(DEFAULT_FOOTER);
  const [quickEmail, setQuickEmail] = useState('');
  const [quickState, setQuickState] = useState('idle'); // 'idle' | 'submitting' | 'sent' | 'error'
  const [quickMsg, setQuickMsg] = useState('');

  useEffect(() => {
    fetch('/api/settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.settings?.footer) {
          setData((prev) => ({
            ...prev,
            ...json.settings.footer,
          }));
        }
      })
      .catch((err) => console.error('Error loading dynamic footer:', err));

    const handleSync = (event) => {
      if (event.data?.type === 'AR_ADMIN_SYNC' && event.data?.settings?.footer) {
        setData((prev) => ({
          ...prev,
          ...event.data.settings.footer,
        }));
      }
    };
    window.addEventListener('message', handleSync);
    return () => window.removeEventListener('message', handleSync);
  }, []);

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    const cleaned = quickEmail.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleaned)) {
      setQuickState('error');
      setQuickMsg('Please enter a valid email address.');
      return;
    }

    setQuickState('submitting');
    setQuickMsg('');

    try {
      const res = await fetch('/api/queries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleaned.split('@')[0] || 'Footer Request',
          email: cleaned,
          service: 'General Painting',
          details: 'Requested a callback / quote from the website footer bar.',
          source: 'Footer Quick Quote',
        }),
      });
      
      const json = await res.json();
      if (json.success) {
        setQuickState('sent');
        setQuickEmail('');
        setQuickMsg('Thank you — we will be in touch within 24 hours.');
      } else {
        setQuickState('error');
        setQuickMsg(json.error || 'Could not send request. Please try again.');
      }
    } catch {
      setQuickState('error');
      setQuickMsg('Network error. Please call 07309 092376 or use our Contact page.');
    }
  };

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        {/* Top Callout & Quick Quote Bar */}
        <div className="site-footer-top">
          <div className="site-footer-callout">
            <span className="site-footer-kicker">{data.calloutKicker || 'Free consultation'}</span>
            <h3 className="site-footer-headline">
              {data.calloutHeadline || 'Walls finished with'} <em>{data.calloutEm || 'craftsmanship.'}</em>
            </h3>
          </div>
        </div>

        {/* 4 Architectural Footer Columns */}
        <div className="site-footer-cols">
          <div>
            <Link className="logo site-footer-logo" href="/">
              <img
                src="/assets/images/header-logo.jpg"
                alt="AR Matt & Gloss Decorators"
                style={{ mixBlendMode: 'multiply' }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/assets/graphics/brand-fallback.svg';
                }}
              />
              <BrandLogo />
            </Link>
            <p className="site-footer-about">{data.aboutText}</p>
          </div>

          <div>
            <h4>{data.servicesHeading || 'Services'}</h4>
            {(data.servicesLinks || DEFAULT_FOOTER.servicesLinks).map((link, idx) => (
              <Link key={idx} href={link.href}>
                {link.label}
              </Link>
            ))}
          </div>

          <div>
            <h4>{data.contactHeading || 'Contact us'}</h4>
            {data.phone1 && <a href={`tel:${data.phone1.replace(/\s+/g, '')}`}>{data.phone1}</a>}
            {data.phone2 && <a href={`tel:${data.phone2.replace(/\s+/g, '')}`}>{data.phone2}</a>}
            {data.email && (
              <a href={`mailto:${data.email}`} style={{ wordBreak: 'break-word' }}>
                {data.email}
              </a>
            )}
            {data.address && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${data.address} (opens Google Maps)`}
              >
                {data.address}
              </a>
            )}
          </div>

          <div>
            <h4>{data.hoursHeading || 'Business hours'}</h4>
            {data.hoursWeekday && <p>{data.hoursWeekday}</p>}
            {data.hoursSaturday && <p>{data.hoursSaturday}</p>}
            {data.hoursSunday && <p>{data.hoursSunday}</p>}
          </div>
        </div>

        {/* London Locations */}
        <div
          className="site-footer-locations"
          style={{
            marginTop: '2.5rem',
            paddingTop: '1.75rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <h4
            style={{
              fontSize: '1.05rem',
              fontWeight: 900,
              color: '#c5a880',
              textTransform: 'uppercase',
              letterSpacing: '0.14em',
              marginBottom: '1.1rem',
              paddingBottom: '4px',
              borderBottom: '2px solid #c5a880',
              display: 'inline-block',
              opacity: 1,
            }}
          >
            London Locations
          </h4>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '0.35rem 1.5rem',
              fontSize: '0.82rem',
              lineHeight: 1.6,
              opacity: 0.78,
            }}
          >
            {[
              'Kensington',
              'Chelsea',
              'Slone Square',
              'Notting Hill',
              'Holland Park',
              'Earls Court',
              'Belgravia',
              'Westminster',
              'Oxford Street',
              'Bond Street',
              'Soho',
              'Fitzrovia',
              'Covent Garden',
              'Green Park',
              'Marble Arch',
              'Pimlico',
              'Bayswater',
              'Marylebone',
              'Baker Street',
              'Paddington',
              'Holbron',
              'City Of London',
              'Canary Wharf',
              'Maida Vale',
              'St John’s Wood',
              'Camden Town',
              'Belsize Park',
              'Hampstead',
              'Fulham',
              'Hammersmith',
              'Barons Court',
              'Sheherd’s Bush',
              'Ravenscourt',
              'Chiswick',
              'Stamford Brook',
              'Turnham Green',
              'Acton',
              'Ealing',
              'Battersea',
              'Clapham',
              'Wandsworth',
              'Richmond',
              'Kew',
              'Sheen',
              'Barnes',
              'Putney',
              'Petersham',
              'Mortlake',
              'St Margarets',
              'Kingston',
              'Teddington',
              'Hampton',
              'Twickenham',
              'Wimbledon',
              'Golders Green',
              'Archway',
              'Finsbury',
              'Islington',
              'Kilbrun',
              'Willesden',
              'Cricklewood',
              'Hendon',
              'Finchley',
              'Muswell Hill',
              'Southgate',
              'Wembley',
            ].map((loc, idx) => (
              <Link
                key={idx}
                href="/contact"
                style={{
                  color: 'inherit',
                  textDecoration: 'none',
                }}
              >
                {loc}
              </Link>
            ))}
          </div>
        </div>

        {/* Full-Width Architectural Brand Watermark */}
        <div className="site-footer-watermark" aria-hidden="true">
          {data.watermarkText || 'AR MATT & GLOSS'}
        </div>

        {/* Bottom Baseline Metadata */}
        <div className="site-footer-bottom">
          <p>{data.copyright}</p>
          <span>{data.bottomLocation || 'SURREY · LONDON · GREATER LONDON'}</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
