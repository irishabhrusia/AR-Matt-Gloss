'use client';

import { usePageSettings } from '@/hooks/usePageSettings';
import { DEFAULT_SERVICES_PAGE } from '@/lib/pageDefaults';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePageStyle } from '@/hooks/usePageStyle';
import { useReveal } from '@/hooks/useReveal';
import { SERVICES, BRANDS, HOSTINGER_CDN } from '@/data/servicesData';

export function Services() {
  usePageStyle('/assets/css/services.css');
  useReveal();

  const [servicesList, setServicesList] = useState(SERVICES);
  const stackRef = useRef(null);

  useEffect(() => {
    fetch('/api/services')
      .then((r) => r.json())
      .then((j) => {
        if (j.success && j.services?.length) {
          const activeOnly = j.services.filter((s) => s.active !== false);
          if (activeOnly.length) {
            setServicesList((prev) => {
              return activeOnly.map((s) => {
                const fallback = prev.find((p) => p.slug === s.slug) || prev[0];
                return {
                  ...fallback,
                  ...s,
                  serviceOverviewBullets: s.features?.length ? s.features : fallback.serviceOverviewBullets,
                  serviceOverviewLabel: fallback.serviceOverviewLabel || s.title,
                };
              });
            });
          }
        }
      })
      .catch((e) => console.error(e));
  }, []);

  useEffect(() => {
    const STEP = 16;
    let rafId = 0;

    function updateFlow() {
      rafId = 0;
      if (!stackRef.current) return;
      const cards = Array.from(stackRef.current.querySelectorAll('.sv'));
      if (window.innerWidth < 981 || window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
        cards.forEach((c) => {
          if (c.style.transform) c.style.transform = '';
          if (c.style.filter) c.style.filter = '';
        });
        return;
      }

      // Batch all DOM measurements before mutating styles (zero layout thrash)
      const tops = cards.map((c) => c.getBoundingClientRect().top);
      const heights = cards.map((c) => c.offsetHeight || 500);
      const progress = cards.map((_, i) => {
        if (i >= cards.length - 1) return 0;
        const h = heights[i];
        const d = tops[i + 1] - tops[i];
        return Math.max(0, Math.min(1, (h - d) / Math.max(1, h - STEP)));
      });

      let depth = 0;
      for (let i = cards.length - 1; i >= 0; i--) {
        if (i < cards.length - 1) {
          depth += progress[i];
        }
        const scale = Math.max(0.82, 1 - 0.035 * depth);
        const brightness = Math.max(0.84, 1 - 0.03 * depth);
        const nextTransform = depth > 0 ? `scale(${scale})` : '';
        const nextFilter = depth > 0 ? `brightness(${brightness})` : '';
        if (cards[i].style.transform !== nextTransform) cards[i].style.transform = nextTransform;
        if (cards[i].style.filter !== nextFilter) cards[i].style.filter = nextFilter;
      }
    }

    function scheduleFlow() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFlow);
      }
    }

    window.addEventListener('scroll', scheduleFlow, { passive: true });
    window.addEventListener('resize', scheduleFlow, { passive: true });
    updateFlow();

    return () => {
      window.removeEventListener('scroll', scheduleFlow);
      window.removeEventListener('resize', scheduleFlow);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [servicesList.length]);

  const { pageData } = usePageSettings('servicesPage', DEFAULT_SERVICES_PAGE);

  return (
    <main className="services-page">
      <div className="hero">
        <div className="w">
          <div className="crumb">
            <Link href="/">Home</Link>/<b>Services</b>
          </div>
          <div className="eb">{pageData.eyebrow}</div>
          <h1>{pageData.titlePrefix} <span>{pageData.titleHighlight}</span></h1>
          <div className="hh">
            <p className="lead">
              {pageData.lead}
            </p>
            <div className="hs stats rvl">
              <div><b key={servicesList.length}>{servicesList.length}</b><span>{pageData.stat1Label}</span></div>
              <div><b key={(Array.isArray(pageData.brandsList) && pageData.brandsList.length) || BRANDS.length}>{(Array.isArray(pageData.brandsList) && pageData.brandsList.length) || BRANDS.length}</b><span>{pageData.stat2Label}</span></div>
              <div><b key={pageData.stat3Value}>{pageData.stat3Value}</b><span>{pageData.stat3Label}</span></div>
            </div>
          </div>
          <div className="jump" id="jump">
            {servicesList.map((s, i) => (
              <a key={s.slug} href={`#s${i}`}>{s.title}</a>
            ))}
          </div>
        </div>
      </div>

      <div className="w stack" id="stack" ref={stackRef}>
        {servicesList.map((s, i) => {
          const imgUrl = s.heroImage || (HOSTINGER_CDN + (s.serviceOverviewImage || ''));
          const serviceUrl = s.slug === 'limewash-specialist' ? '/services/limewash-specialist' : `/services/${s.slug}`;
          return (
            <Link
              key={s.slug}
              className="sv"
              id={`s${i}`}
              href={serviceUrl}
              style={{ '--t': '#FFFFFF', '--k': i }}
            >
              <div className="tx">
                <h2>{s.title}</h2>
                <p>{s.desc}</p>
                <ul>
                  {(s.serviceOverviewBullets || s.features || []).map((b, bi) => (
                    <li key={bi}>
                      <svg className="i">
                        <use href="#ck" />
                      </svg>
                      {b}
                    </li>
                  ))}
                </ul>
                <span className="go">
                  Explore {s.title}{' '}
                  <svg className="i">
                    <use href="#ar" />
                  </svg>
                </span>
              </div>
              <div className="fr" style={{ '--u': `url('${imgUrl}')` }}>
                <img
                  src={imgUrl}
                  alt={`${s.serviceOverviewLabel || s.title} by AR Matt & Gloss Decorators`}
                  loading="lazy"
                />
                <small>{s.serviceOverviewLabel || s.title}</small>
              </div>
            </Link>
          );
        })}
      </div>

      <section className="band">
        <div className="w">
          <div className="hd rvl">
            <div>
              <div className="eb">{pageData.brandsEyebrow}</div>
              <h2>{pageData.brandsTitle}</h2>
            </div>
            <p className="lead">
              {pageData.brandsLead}
            </p>
          </div>
          <div className="brands rvl" id="br">
            {(Array.isArray(pageData.brandsList) && pageData.brandsList.length > 0 ? pageData.brandsList : BRANDS).map((brand, i) => (
              <span key={i}>{brand}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="services-process">
        <div className="w">
          <div className="hd rvl">
            <div>
              <div className="eb">{pageData.processEyebrow}</div>
              <h2>{pageData.processTitle}</h2>
            </div>
            <p className="lead">{pageData.processLead}</p>
          </div>
          <div className="steps rvl">
            {(Array.isArray(pageData.processSteps) && pageData.processSteps.length > 0
              ? pageData.processSteps
              : DEFAULT_SERVICES_PAGE.processSteps
            ).map((step, idx) => (
              <div className="st" key={idx}>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="w rvl">
          <h2>{pageData.ctaTitle}</h2>
          <p>{pageData.ctaLead}</p>
          <div className="acts" style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link className="btn p" href="/contact">
              {pageData.ctaPrimaryText}{' '}
              <svg className="i">
                <use href="#ar" />
              </svg>
            </Link>
            <Link className="btn o" href="/portfolio">{pageData.ctaSecondaryText}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Services;
