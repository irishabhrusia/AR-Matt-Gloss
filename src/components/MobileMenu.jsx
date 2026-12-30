'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function MobileMenu({ isOpen, onClose }) {
  const pathname = usePathname() || '/';
  const path = pathname;
  const [servicesOpen, setServicesOpen] = useState(false);

  const isHome = path === '/' || path === '/index.html';
  const isServices = path.startsWith('/services') && !path.includes('limewash-specialist');
  const isLimewash = path.includes('limewash-specialist');
  const isPortfolio = path === '/portfolio' || path === '/portfolio.html';
  const isTestimonials = path === '/testimonials' || path === '/testimonials.html';
  const isContact = path === '/contact' || path === '/contact.html';

  // Auto-expand services if the user is currently on a service page
  useEffect(() => {
    if (path.startsWith('/services')) {
      setServicesOpen(true);
    }
  }, [path]);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const toggleServices = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setServicesOpen((prev) => !prev);
  };

  return (
    <div
      className={`menu ${isOpen ? 'o' : ''}`}
      id="mn"
      aria-hidden={!isOpen}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1050,
        background: '#FFFFFF',
        transform: isOpen ? 'translateY(0)' : 'translateY(-100%)',
        visibility: isOpen ? 'visible' : 'hidden',
        pointerEvents: isOpen ? 'auto' : 'none',
      }}
      onClick={(e) => {
        if (e.target.id === 'mn') {
          onClose();
        }
      }}
    >
      {/* Top Header inside Menu */}
      <div className="mobile-menu-top">
        <Link href="/" title="AR Matt & Gloss Decorators - Home" className="mobile-menu-brand-wrap" onClick={onClose}>
          <img
            src="/assets/images/header-logo.jpg"
            alt="AR Matt & Gloss Decorators"
            title="AR Matt & Gloss Decorators"
            className="mobile-menu-logo-img"
            style={{ mixBlendMode: 'multiply' }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/assets/graphics/brand-fallback.svg';
            }}
          />
          <span className="mobile-menu-brand">AR Matt &amp; Gloss</span>
        </Link>
        <button
          type="button"
          className="mobile-menu-close"
          onClick={onClose}
          aria-label="Close menu"
        >
          ✕
        </button>
      </div>

      <Link className={`mobile-menu-link ${isHome ? 'active' : ''}`} href="/" title="Home" onClick={onClose}>
        Home
      </Link>

      {/* Services with Collapse / Expand Accordion */}
      <div className="mobile-services-accordion">
        <div className="mobile-services-header">
          <Link className={`mobile-menu-link ${isServices ? 'active' : ''}`} href="/services" title="Our Painting & Decorating Services" onClick={onClose}>
            Services
          </Link>
          <button
            type="button"
            className={`mobile-expand-btn ${servicesOpen ? 'open' : ''}`}
            onClick={toggleServices}
            aria-label="Toggle Services submenu"
            aria-expanded={servicesOpen}
          >
            <svg viewBox="0 0 24 24" className="mobile-chevron-icon">
              <path
                d="M6 9l6 6 6-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <div className={`mobile-sub-menu ${servicesOpen ? 'expanded' : ''}`}>
          <Link
            className={`sm ${path === '/services/interior-painting' ? 'active' : ''}`}
            href="/services/interior-painting"
            title="Interior Painting Services"
            onClick={onClose}
          >
            Interior Painting <span>→</span>
          </Link>
          <Link
            className={`sm ${path === '/services/exterior-painting' ? 'active' : ''}`}
            href="/services/exterior-painting"
            title="Exterior Painting Services"
            onClick={onClose}
          >
            Exterior Painting <span>→</span>
          </Link>
          <Link
            className={`sm ${path === '/services/limewash-specialist' ? 'active' : ''}`}
            href="/services/limewash-specialist"
            title="Limewash Specialist Services"
            onClick={onClose}
          >
            Limewash Specialist <span>→</span>
          </Link>
          <Link
            className={`sm ${path === '/services/decorative-finishes' ? 'active' : ''}`}
            href="/services/decorative-finishes"
            title="Decorative Finishes Services"
            onClick={onClose}
          >
            Decorative Finishes <span>→</span>
          </Link>
          <Link
            className={`sm ${path === '/services/spray-painting' || path === '/services/cabinet-refinishing' || path === '/services/spray-refinishing' ? 'active' : ''}`}
            href="/services/spray-painting"
            title="Spray Painting Services"
            onClick={onClose}
          >
            Spray Painting <span>→</span>
          </Link>
          <Link
            className={`sm ${path === '/services/commercial-painting' ? 'active' : ''}`}
            href="/services/commercial-painting"
            title="Commercial Painting Services"
            onClick={onClose}
          >
            Commercial Painting <span>→</span>
          </Link>
        </div>
      </div>

      <Link className={`mobile-menu-link ${isPortfolio ? 'active' : ''}`} href="/portfolio" title="View Our Portfolio" onClick={onClose}>
        Portfolio
      </Link>
      <Link className={`mobile-menu-link ${isLimewash ? 'active' : ''}`} href="/services/limewash-specialist" title="Limewash Specialist" onClick={onClose}>
        Limewash Specialist
      </Link>
      <Link className={`mobile-menu-link ${isTestimonials ? 'active' : ''}`} href="/testimonials" title="Client Testimonials" onClick={onClose}>
        Testimonials
      </Link>
      <Link className={`mobile-menu-link ${isContact ? 'active' : ''}`} href="/contact" title="Contact Us" onClick={onClose}>
        Contact
      </Link>

      {/* Quick Call & Quote at bottom of menu */}
      <div className="mobile-menu-cta">
        <a className="mobile-tel-link" href="tel:07309092376" title="Call us on 07309 092376" onClick={onClose}>
          <svg className="i" style={{ width: '1.2em', height: '1.2em' }}>
            <use href="#ph" />
          </svg>
          07309 092376
        </a>
        <Link
          className="btn p btn-quote"
          href="/contact"
          title="Get a free quote"
          onClick={onClose}
          style={{ background: '#8F9C95', borderColor: '#8F9C95', color: '#FFFFFF' }}
        >
          Get free quote
        </Link>
      </div>
    </div>
  );
}
