'use client';

import { usePageSettings } from '@/hooks/usePageSettings';
import { DEFAULT_PORTFOLIO_PAGE } from '@/lib/pageDefaults';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePageStyle } from '@/hooks/usePageStyle';
import { useReveal } from '@/hooks/useReveal';
import { PORTFOLIO_PROJECTS, getImageUrl } from '@/data/portfolioData';

const CATEGORIES = ['All', 'Interior', 'Exterior', 'Roofline'];

export function Portfolio() {
  usePageStyle('/assets/css/portfolio.css');

  const [projectsList, setProjectsList] = useState(PORTFOLIO_PROJECTS);
  const [curCategory, setCurCategory] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [phoneVal, setPhoneVal] = useState('');

  useReveal([curCategory, projectsList]);

  useEffect(() => {
    fetch('/api/portfolio')
      .then((r) => r.json())
      .then((j) => {
        if (j.success && j.portfolio?.length) {
          const activeOnly = j.portfolio.filter((p) => p.active !== false);
          if (activeOnly.length) {
            setProjectsList(activeOnly);
          }
        }
      })
      .catch((e) => console.error(e));
  }, []);

  // Page title (HTML <title> ke hisaab se)
  useEffect(() => {
    document.title = 'Portfolio | AR Matt & Gloss Decorators';
  }, []);

  // Lightbox ke liye saari photos (before + after)
  const allPhotos = [];
  projectsList.forEach((p) => {
    allPhotos.push(
      { url: getImageUrl(p.imgBefore), caption: `${p.title} (Before / In progress)` },
      { url: getImageUrl(p.imgAfter), caption: `${p.title} (Completed finish)` }
    );
  });

  const getFilteredCount = (g) => {
    if (g === 'All') return projectsList.length;
    return projectsList.filter((p) => p.category === g).length;
  };

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIdx === null) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        setLightboxIdx((prev) => {
          const pairStart = Math.floor(prev / 2) * 2;
          return prev === pairStart ? pairStart + 1 : pairStart;
        });
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, allPhotos.length]);

  const activeProjectsCount = getFilteredCount(curCategory);

  const { pageData, company } = usePageSettings('portfolioPage', DEFAULT_PORTFOLIO_PAGE);

  return (
    <main className="portfolio-page">
      <style>{`
        .portfolio-page .cases-dark-wrap {
          background: transparent;
          padding: 44px 0 60px;
          color: var(--ink, #12251F);
        }
        .portfolio-page .cases-dark-wrap .cases {
          display: grid;
          gap: 52px;
          padding: 0;
        }
        .portfolio-page .case-dark {
          padding: 0;
        }
        .portfolio-page .case-head {
          text-align: center;
          margin-bottom: 22px;
        }
        .portfolio-page .case-head h2 {
          color: var(--ink, #12251F);
          font-size: clamp(1.35rem, 2.2vw, 1.85rem);
          font-weight: 700;
          margin: 0 0 10px;
        }
        .portfolio-page .case-underline {
          display: inline-block;
          width: 64px;
          height: 3px;
          border-radius: 999px;
          background: linear-gradient(90deg, #e05a36, #f08a4b);
        }
        .portfolio-page .case-pair {
          position: relative;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          max-width: 1000px;
          margin: 0 auto;
          align-items: center;
        }
        .portfolio-page .case-dark .fr {
          position: relative;
          border-radius: 14px;
          overflow: hidden;
          margin: 0;
          aspect-ratio: 4 / 3;
          background: #1f2126;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.14);
        }
        .portfolio-page .case-dark .fr img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.35s ease;
        }
        .portfolio-page .case-dark .fr:hover img {
          transform: scale(1.03);
        }
        .portfolio-page .case-dark .fr .en {
          position: absolute;
          top: 50%;
          left: 50%;
          right: auto;
          bottom: auto;
          transform: translate(-50%, -50%);
          background: rgba(20, 21, 24, 0.72);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.22);
          padding: 10px 18px;
          border-radius: 999px;
          font-size: 0.9rem;
          font-weight: 500;
          backdrop-filter: blur(6px);
          opacity: 0;
          transition: opacity 0.25s ease;
          pointer-events: none;
          white-space: nowrap;
        }
        .portfolio-page .case-dark .fr:hover .en,
        .portfolio-page .case-dark .fr:focus-visible .en {
          opacity: 1;
          transform: translate(-50%, -50%);
        }
        .portfolio-page .case-next {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          z-index: 3;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(20, 21, 24, 0.88);
          color: #ffffff;
          font-size: 1.35rem;
          line-height: 1;
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.2s ease;
        }
        .portfolio-page .case-next:hover {
          background: #e05a36;
          transform: translate(-50%, -50%) scale(1.06);
        }
        @media (max-width: 768px) {
          .portfolio-page .cases-dark-wrap {
            padding: 36px 0 48px;
          }
          .portfolio-page .case-pair {
            grid-template-columns: 1fr;
          }
          .portfolio-page .case-next {
            display: none;
          }
        }
      `}</style>
      {/* Hero */}
      <div className="hero">
        <div className="w">
          <div className="crumb">
            <Link href="/">Home</Link>/<b>Portfolio</b>
          </div>
          <div className="eb">{pageData.eyebrow}</div>
          <h1>
            {pageData.titlePrefix}<em>{pageData.titleEm}</em>{pageData.titleSuffix}
          </h1>
          <div className="hh">
            <p className="lead">
              {pageData.lead}
            </p>
            <div className="hs stats rvl">
              <div><b key={pageData.stat1Value}>{pageData.stat1Value}</b><span>{pageData.stat1Label}</span></div>
              <div><b key={pageData.stat2Value}>{pageData.stat2Value}</b><span>{pageData.stat2Label}</span></div>
              <div><b key={pageData.stat3Value}>{pageData.stat3Value}</b><span>{pageData.stat3Label}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Project cases */}
      <section className="cases-dark-wrap" id="cases" aria-label="Project case studies">
        <div className="w">
          <div className="cases">
            {projectsList
              .map((p, origIdx) => ({ p, origIdx }))
              .filter(({ p }) => curCategory === 'All' || p.category === curCategory)
              .map(({ p, origIdx }) => (
                <article
                  key={p._id || p.id || origIdx}
                  className="case case-dark rvl in"
                  id={`c${origIdx}`}
                  data-g={p.category}
                  data-i={origIdx}
                >
                  <div className="case-head">
                    <h2>{p.title}</h2>
                    <span className="case-underline" aria-hidden="true" />
                  </div>

                  <div className="case-pair">
                    <figure
                      className="fr"
                      tabIndex={0}
                      role="button"
                      aria-label={`View full size ${p.title} photo 1`}
                      style={{ '--u': `url('${getImageUrl(p.imgBefore)}')`, cursor: 'pointer' }}
                      onClick={() => setLightboxIdx(origIdx * 2)}
                      onKeyDown={(e) => { if (e.key === 'Enter') setLightboxIdx(origIdx * 2); }}
                    >
                      <img src={getImageUrl(p.imgBefore)} alt={`${p.title} photo 1`} loading="lazy" />
                      <span className="en">⤢ View Full Size</span>
                    </figure>

                    <button
                      type="button"
                      className="case-next"
                      aria-label={`View ${p.title} completed photo`}
                      onClick={() => setLightboxIdx(origIdx * 2 + 1)}
                    >
                      ›
                    </button>

                    <figure
                      className="fr"
                      tabIndex={0}
                      role="button"
                      aria-label={`View full size ${p.title} photo 2`}
                      style={{ '--u': `url('${getImageUrl(p.imgAfter)}')`, cursor: 'pointer' }}
                      onClick={() => setLightboxIdx(origIdx * 2 + 1)}
                      onKeyDown={(e) => { if (e.key === 'Enter') setLightboxIdx(origIdx * 2 + 1); }}
                    >
                      <img src={getImageUrl(p.imgAfter)} alt={`${p.title} photo 2`} loading="lazy" />
                      <span className="en">⤢ View Full Size</span>
                    </figure>
                  </div>
                </article>
              ))}
          </div>
        </div>
      </section>

      {/* Portfolio overview for SEO & client context */}
      <section style={{ padding: '16px 0 48px' }}>
        <div className="w" style={{ maxWidth: '880px' }}>
          <div className="eb">Craftsmanship on every project</div>
          <h2 style={{ marginBottom: '12px' }}>How we deliver lasting finishes across London and Surrey.</h2>
          <p className="lead" style={{ marginBottom: '16px' }}>
            Every project in our portfolio reflects more than 28 years of hands-on painting and decorating experience across period homes, modern apartments, and commercial properties in Greater London and Surrey. From thorough surface preparation, sanding, and priming to crisp cutting-in and durable topcoats, we focus on the details that keep walls, woodwork, and exteriors looking fresh for years.
          </p>
          <p style={{ margin: '0 0 12px', color: 'var(--mut)', lineHeight: 1.7 }}>
            Our interior projects cover living rooms, bedrooms, kitchens, hallways, staircases, and bespoke woodwork finished with trusted brands such as Dulux, Farrow &amp; Ball, Little Greene, Crown, and Johnstone’s. For exterior work, we prepare masonry, front doors, timber fascias, soffits, and metalwork with weather-resistant coatings suited to the British climate.
          </p>
          <p style={{ margin: 0, color: 'var(--mut)', lineHeight: 1.7 }}>
            Looking for a specific finish such as breathable mineral limewash, hand-painted feature walls, or smooth kitchen cabinet spray painting? Browse our full list of <Link href="/services" style={{ color: 'inherit', textDecoration: 'underline' }}>decorating services</Link> or read feedback from homeowners on our <Link href="/testimonials" style={{ color: 'inherit', textDecoration: 'underline' }}>testimonials page</Link>.
          </p>
        </div>
      </section>

      {/* Quote section */}
      <section className="portfolio-quote" id="quote">
        <div className="w">
          <div className="qt">
            <div className="rvl in">
              <div className="eb">{pageData.quoteEyebrow}</div>
              <h2>
                {pageData.quoteTitlePrefix} <em>{pageData.quoteTitleEm}</em>
              </h2>
              <p className="lead">
                {pageData.quoteLead}
              </p>
              <div className="ct">
                <div suppressHydrationWarning>
                  <svg className="i"><use href="#ph" /></svg>{company.phone1} / {company.phone2}
                </div>
                <div suppressHydrationWarning>
                  <svg className="i"><use href="#ml" /></svg>{company.email}
                </div>
                <div suppressHydrationWarning>
                  <svg className="i"><use href="#mp" /></svg>{company.address}
                </div>
              </div>
            </div>

            <form
              id="f"
              className="rvl in"
              suppressHydrationWarning
              onSubmit={(e) => {
                e.preventDefault();
                if (!phoneVal.trim()) {
                  document.getElementById('p')?.focus();
                  return;
                }
                setFormSubmitted(true);
              }}
            >
              {!formSubmitted ? (
                <div id="fb2" style={{ display: 'grid', gap: '16px' }}>
                  <div>
                    <label htmlFor="s">Project type</label>
                    <select id="s" suppressHydrationWarning>
                      {PORTFOLIO_PROJECTS.map((p, i) => (
                        <option key={i}>{p.title}</option>
                      ))}
                      <option>Other / not sure</option>
                    </select>
                  </div>
                  <div className="f2">
                    <div>
                      <label htmlFor="n">Name</label>
                      <input id="n" placeholder="Your name" autoComplete="name" suppressHydrationWarning />
                    </div>
                    <div>
                      <label htmlFor="p">Phone</label>
                      <input
                        id="p"
                        type="tel"
                        placeholder="e.g. 07700 900123"
                        autoComplete="tel"
                        value={phoneVal}
                        onChange={(e) => setPhoneVal(e.target.value)}
                        suppressHydrationWarning
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="em">Email</label>
                    <input
                      id="em"
                      type="email"
                      placeholder="you@email.com"
                      autoComplete="email"
                      suppressHydrationWarning
                    />
                  </div>
                  <div className="f2">
                    <div>
                      <label htmlFor="a">Postcode</label>
                      <input id="a" placeholder="e.g. TW9 2QA" autoComplete="postal-code" suppressHydrationWarning />
                    </div>
                    <div>
                      <label htmlFor="bd">Budget</label>
                      <select id="bd" defaultValue="" suppressHydrationWarning>
                        <option value="">Select a range</option>
                        <option>Under £500</option>
                        <option>£500 – £1,000</option>
                        <option>£1,000 – £2,500</option>
                        <option>£2,500 – £5,000</option>
                        <option>£5,000+</option>
                        <option>Not sure yet</option>
                      </select>
                    </div>
                  </div>
                  <button className="btn p" type="submit" style={{ justifyContent: 'center' }} suppressHydrationWarning>
                    Get a free quote{' '}
                    <svg className="i">
                      <use href="#ar" />
                    </svg>
                  </button>
                  <small>Reply within 24 hours. No obligation.</small>
                </div>
              ) : (
                <div className="done" id="dn" style={{ display: 'block' }}>
                  <svg className="i" style={{ width: '48px', height: '48px', color: 'var(--acct)' }}>
                    <use href="#ck" />
                  </svg>
                  <h3 style={{ margin: '12px 0 6px' }}>Thank you, we’ve got it.</h3>
                  <p style={{ margin: 0, color: 'var(--mut)' }}>The team will be in touch shortly.</p>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <div
        className={`lb ${lightboxIdx !== null ? 'o' : ''}`}
        id="lb"
        onClick={(e) => {
          if (e.target.id === 'lb' || e.target.closest('.x')) {
            setLightboxIdx(null);
          }
        }}
      >
        <button className="x" aria-label="Close" onClick={() => setLightboxIdx(null)}>×</button>
        <button
          className="pv"
          aria-label="Previous"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIdx((prev) => {
              const pairStart = Math.floor(prev / 2) * 2;
              return prev === pairStart ? pairStart + 1 : pairStart;
            });
          }}
        >
          ‹
        </button>
        {lightboxIdx !== null && (
          <>
            <img src={allPhotos[lightboxIdx].url} alt="" />
            <div className="cap">{allPhotos[lightboxIdx].caption}</div>
          </>
        )}
        <button
          className="nx"
          aria-label="Next"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIdx((prev) => {
              const pairStart = Math.floor(prev / 2) * 2;
              return prev === pairStart ? pairStart + 1 : pairStart;
            });
          }}
        >
          ›
        </button>
      </div>
    </main>
  );
}

export default Portfolio;
