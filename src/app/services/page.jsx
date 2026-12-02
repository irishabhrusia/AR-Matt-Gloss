'use client';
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
    function flow() {
      if (!stackRef.current) return;
      const cards = Array.from(stackRef.current.querySelectorAll('.sv'));
      if (window.innerWidth < 981 || window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
        cards.forEach((c) => {
          c.style.transform = '';
          c.style.filter = '';
        });
        return;
      }

      const progress = cards.map((c, i) => {
        const next = cards[i + 1];
        if (!next) return 0;
        const h = c.offsetHeight || 500;
        const d = next.getBoundingClientRect().top - c.getBoundingClientRect().top;
        return Math.max(0, Math.min(1, (h - d) / Math.max(1, h - STEP)));
      });

      let depth = 0;
      for (let i = cards.length - 1; i >= 0; i--) {
        if (i < cards.length - 1) {
          depth += progress[i];
        }
        const scale = Math.max(0.82, 1 - 0.035 * depth);
        const brightness = Math.max(0.84, 1 - 0.03 * depth);
        cards[i].style.transform = depth > 0 ? `scale(${scale})` : '';
        cards[i].style.filter = depth > 0 ? `brightness(${brightness})` : '';
      }
    }

    window.addEventListener('scroll', flow, { passive: true });
    window.addEventListener('resize', flow);
    flow();

    return () => {
      window.removeEventListener('scroll', flow);
      window.removeEventListener('resize', flow);
    };
  }, [servicesList.length]);

  return (
    <main className="services-page">
      <div className="hero">
        <div className="w">
          <div className="crumb">
            <Link href="/">Home</Link>/<b>Services</b>
          </div>
          <div className="eb">What we do</div>
          <h1>Our <span>Services</span></h1>
          <div className="hh">
            <p className="lead">
              Professional painting and decorating for homes and businesses across Greater London and Surrey. Choose a service to see exactly what’s included.
            </p>
            <div className="hs stats rvl">
              <div><b data-n={servicesList.length}>0</b><span>Services offered</span></div>
              <div><b data-n={BRANDS.length}>0</b><span>Trusted brands</span></div>
              <div><b data-n="28">0</b><span>Years of experience</span></div>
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
              <div className="eb">Trusted brands</div>
              <h2>Brands we use.</h2>
            </div>
            <p className="lead">
              We partner with industry-leading manufacturers for premium quality, exceptional durability and a flawless finish.
            </p>
          </div>
          <div className="brands rvl" id="br">
            {BRANDS.map((brand, i) => (
              <span key={i}>{brand}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="services-process">
        <div className="w">
          <div className="hd rvl">
            <div>
              <div className="eb">Our process</div>
              <h2>Our proven process.</h2>
            </div>
            <p className="lead">A systematic approach that ensures quality results on every project.</p>
          </div>
          <div className="steps rvl">
            <div className="st">
              <h3>Consultation</h3>
              <p>Free on-site assessment and detailed quote.</p>
            </div>
            <div className="st">
              <h3>Preparation</h3>
              <p>Surface prep, protection, and material selection.</p>
            </div>
            <div className="st">
              <h3>Execution</h3>
              <p>Professional painting with attention to detail.</p>
            </div>
            <div className="st">
              <h3>Inspection</h3>
              <p>Final walkthrough and quality assurance.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="w rvl">
          <h2>Not sure which service you need?</h2>
          <p>Tell us about your project and we’ll recommend the right approach, with a free, no-obligation quote.</p>
          <div className="acts" style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link className="btn p" href="/contact">
              Get a free quote{' '}
              <svg className="i">
                <use href="#ar" />
              </svg>
            </Link>
            <Link className="btn o" href="/portfolio">See our portfolio</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Services;
