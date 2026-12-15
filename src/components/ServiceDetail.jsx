'use client';

import { usePageSettings } from '@/hooks/usePageSettings';
import { getDefaultServiceDetail } from '@/lib/pageDefaults';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { usePageStyle } from '@/hooks/usePageStyle';
import { useReveal } from '@/hooks/useReveal';
import { SERVICES, BRANDS } from '@/data/servicesData';

const SPACE_DESCRIPTIONS = {
  'Living Room': 'Careful masking, silky matt finishes, and sharp cut lines around trims.',
  Bedroom: 'Restful, even colour and low-VOC finishes crafted for calm everyday living.',
  Kitchen: 'Durable, scrubbable paintwork and crisp finishes built for busy kitchens.',
  'Interior Hallway': 'Hard-wearing finishes that brighten high-traffic entrances and corridors.',
  'Staircases and Landings': 'Precision cutting-in across spindles, banisters, and tall stairwell walls.',
  'Exterior House Painting': 'Deep preparation and durable exterior weather-proofing across masonry and trim.',
  'Front Door Painting': 'Weather-tight satin and gloss finishes for a crisp, welcoming entrance.',
  'Metal Driveway Gates': 'Rust treatment, metal priming, and hard-wearing protective exterior topcoats.',
  'Exterior Staircases': 'Thorough surface prep with slip-safe, weather-resistant masonry and ironwork.',
  'Roof Fascia': 'High-adhesion trim systems built to withstand wind, sun, and rain.',
  'Roof Soffits': 'Complete overhead preparation for bright, clean, flaking-free soffits.',
  'Roof Painting': 'Specialist protective coatings for lasting durability and curb appeal.',
  'Colour stripes feature wall': 'Clean bespoke colour blocking measured and masked to razor sharpness.',
  'Geometric pattern wall': 'Tailored angular wall design finished with crisp lines and balanced tones.',
  'Clean lines interior': 'Bespoke linear detailing bringing quiet rhythm and architectural focus.',
  'Full interior transformation': 'Complete room palette renewal uniting walls, woodwork, and natural light.',
};

function getProjectSubtitle(serviceTitle, groupTitle) {
  return (
    SPACE_DESCRIPTIONS[groupTitle] ||
    `Careful surface preparation and specialist ${serviceTitle.toLowerCase()} craftsmanship.`
  );
}

function BeforeAfterAutoSlider({ items, title, onEnlargeIdx }) {
  const count = items?.length || 0;
  const slides = count >= 2 ? [...items, items[0]] : (items || []);
  const [slidePos, setSlidePos] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [resetKey, setResetKey] = useState(0);

  // Continuously advance right-to-left every 3 seconds
  useEffect(() => {
    if (count < 2) return;
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setAnimate(true);
      setSlidePos((prev) => (prev >= count ? 1 : prev + 1));
    }, 3000);
    return () => window.clearInterval(timer);
  }, [count, resetKey]);

  // Re-enable transition cleanly one painted frame after invisible clone snap
  useEffect(() => {
    if (animate) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => setAnimate(true));
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [animate]);

  const safeIdx = count > 0 ? slidePos % count : 0;
  const activeLabel = safeIdx === 0 ? 'Before' : 'After';

  const handleSelectSlide = (idx) => {
    if (idx === safeIdx) {
      setResetKey((k) => k + 1);
      return;
    }
    setAnimate(true);
    // Keep forward right-to-left flow: clicking Before from After slides into the clone
    if (safeIdx === count - 1 && idx === 0) {
      setSlidePos(count);
    } else {
      setSlidePos(idx);
    }
    setResetKey((k) => k + 1);
  };

  return (
    <div
      className="work-compare"
      style={{ cursor: 'default' }}
      aria-roledescription="carousel"
      aria-label={`${title} before and after auto slider`}
    >
      <div
        onTransitionEnd={(e) => {
          if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
          if (slidePos >= count && count >= 2) {
            setAnimate(false);
            setSlidePos(0);
          }
        }}
        style={{
          display: 'flex',
          width: `${slides.length * 100}%`,
          height: '100%',
          transform: `translate3d(-${(slidePos * 100) / slides.length}%, 0, 0)`,
          transition: animate ? 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
      >
        {slides.map((item, idx) => {
          const semanticIdx = count > 0 ? idx % count : idx;
          return (
            <div
              key={`${item.url}-${idx}`}
              style={{
                width: `${100 / slides.length}%`,
                height: '100%',
                position: 'relative',
                flexShrink: 0,
              }}
            >
              {item.url ? (
                <img
                  src={item.url}
                  alt={`${title} ${semanticIdx === 0 ? 'before' : 'after'} decorating`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  loading="eager"
                  draggable={false}
                />
              ) : null}
            </div>
          );
        })}
      </div>

      <span
        className="work-badge"
        style={{
          left: '14px',
          top: '14px',
          background: safeIdx === 0 ? 'rgba(255, 255, 255, 0.94)' : '#8F9C95',
          color: safeIdx === 0 ? '#12251F' : '#FFFFFF',
        }}
      >
        {activeLabel}
      </span>

      <div
        style={{
          position: 'absolute',
          left: '14px',
          bottom: '14px',
          zIndex: 5,
          display: 'inline-flex',
          gap: '4px',
          padding: '4px',
          borderRadius: '8px',
          background: 'rgba(18, 37, 31, 0.72)',
          backdropFilter: 'blur(6px)',
        }}
      >
        {items.map((_, idx) => {
          const isCurrent = idx === safeIdx;
          const label = idx === 0 ? 'Before' : idx === 1 ? 'After' : `Photo ${idx + 1}`;
          return (
            <button
              key={label}
              type="button"
              suppressHydrationWarning
              onClick={() => handleSelectSlide(idx)}
              aria-label={`Show ${title} ${label}`}
              aria-pressed={isCurrent}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: 'none',
                background: isCurrent ? '#FFFFFF' : 'transparent',
                color: isCurrent ? '#12251F' : 'rgba(255, 255, 255, 0.88)',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'background-color 0.2s ease, color 0.2s ease',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        suppressHydrationWarning
        className="work-compare-enlarge"
        aria-label={`View ${title} full size`}
        onClick={() => onEnlargeIdx(safeIdx)}
      >
        ⤢ Full size
      </button>
    </div>
  );
}

function BeforeAfterFrame({ beforeItem, afterItem, title, onEnlarge }) {
  const [pos, setPos] = useState(42);
  const draggingRef = useRef(false);

  const updatePosFromEvent = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(4, Math.min(96, pct)));
  };

  return (
    <div
      className="work-compare"
      role="slider"
      tabIndex={0}
      aria-label={`${title} before and after comparison slider`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      onPointerDown={(e) => {
        if (e.target.closest('.work-compare-enlarge')) return;
        draggingRef.current = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        updatePosFromEvent(e);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updatePosFromEvent(e);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        e.currentTarget.releasePointerCapture?.(e.pointerId);
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setPos((prev) => Math.max(4, prev - 6));
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setPos((prev) => Math.min(96, prev + 6));
        } else if (e.key === 'Home') {
          e.preventDefault();
          setPos(4);
        } else if (e.key === 'End') {
          e.preventDefault();
          setPos(96);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          onEnlarge();
        }
      }}
    >
      <img
        src={beforeItem.url}
        alt={`${title} before decorating`}
        className="work-compare-img"
        loading="lazy"
        draggable={false}
      />
      <img
        src={afterItem.url}
        alt={`${title} after decorating`}
        className="work-compare-img work-compare-after"
        style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
        loading="lazy"
        draggable={false}
      />

      <span className="work-badge work-badge-before" style={{ opacity: pos < 12 ? 0 : 1 }}>
        Before
      </span>
      <span className="work-badge work-badge-after" style={{ opacity: pos > 88 ? 0 : 1 }}>
        After
      </span>

      <div className="work-compare-line" style={{ left: `${pos}%` }} aria-hidden="true">
        <span className="work-compare-handle">↔</span>
      </div>

      <button
        type="button"
        suppressHydrationWarning
        className="work-compare-enlarge"
        aria-label={`View ${title} full size`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onEnlarge();
        }}
      >
        ⤢ Full size
      </button>
    </div>
  );
}

export function ServiceDetail({ slug: propSlug }) {
  const params = useParams();
  const serviceSlug = propSlug || params?.slug || params?.serviceSlug;
  const cleanSlug = (serviceSlug || 'interior-painting').replace('.html', '');

  const svc = SERVICES.find((s) => s.slug === cleanSlug || (cleanSlug === 'spray-refinishing' && s.slug === 'cabinet-refinishing')) || SERVICES[0];

  usePageStyle(`/assets/css/${svc.slug}.css`);
  useReveal([svc.slug]);

  // Gallery filter & lightbox state (scoped strictly to the active project section)
  const [activeWorkCat, setActiveWorkCat] = useState('All spaces');
  const [lightbox, setLightbox] = useState(null);

  const openLightbox = (items, index = 0, title = '') => {
    if (!items || !items.length) return;
    setLightbox({
      items,
      index: Math.max(0, Math.min(index, items.length - 1)),
      title,
    });
  };

  // Form submission state
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [phoneVal, setPhoneVal] = useState('');

  useEffect(() => {
    setActiveWorkCat('All spaces');
  }, [svc.slug]);

  // Related other services
  const { pageData, company } = usePageSettings('serviceDetails', getDefaultServiceDetail(svc.slug), svc.slug);
  const useAutoSlider = [
    'cabinet-refinishing',
    'interior-painting',
    'exterior-painting',
    'decorative-finishes',
    'commercial-painting',
  ].includes(svc.slug);
  const otherServices = SERVICES.filter((s) => s.slug !== svc.slug).slice(0, 3);
  const activeTitle = pageData.title || svc.title || '';
  const titleParts = activeTitle.trim().split(/\s+/);
  const lastTitleWord = titleParts.length > 1 ? titleParts.pop() : '';
  const leadingTitleWords = titleParts.join(' ');
  const activeIncluded = Array.isArray(pageData.included) && pageData.included.length > 0 ? pageData.included : svc.included;
  const activeMarquee = Array.isArray(pageData.marqueeWords) && pageData.marqueeWords.length > 0 ? pageData.marqueeWords : svc.marqueeWords;
  const activeProcessSteps = Array.isArray(pageData.processSteps) && pageData.processSteps.length > 0
    ? pageData.processSteps
    : getDefaultServiceDetail(svc.slug).processSteps;
  const activeSpaces = Array.isArray(pageData.spaces) && pageData.spaces.length > 0 ? pageData.spaces : svc.spaces;
  const activeFaqs = Array.isArray(pageData.faqs) && pageData.faqs.length > 0 ? pageData.faqs : svc.faqs;
  const activeBrands = Array.isArray(pageData.brandsList) && pageData.brandsList.length > 0 ? pageData.brandsList : BRANDS;
  const activePhotos = Array.isArray(pageData.photos) && pageData.photos.length > 0
    ? pageData.photos.map((p) => (Array.isArray(p) ? p : [p.url || '', p.label || 'Project']))
    : svc.photos;

  // Gallery categories & grouped Before/After project showcases
  const projectGroups = [];
  const groupMap = new Map();
  activePhotos.forEach((photo, index) => {
    const label = photo[1] || 'Project';
    let group = groupMap.get(label);
    if (!group) {
      group = { title: label, items: [] };
      groupMap.set(label, group);
      projectGroups.push(group);
    }
    group.items.push({ url: photo[0], label, index });
  });

  const workCats = ['All spaces', ...projectGroups.map((g) => g.title)];
  const filteredGroups = projectGroups.filter(
    (g) => activeWorkCat === 'All spaces' || g.title === activeWorkCat
  );

  // Keyboard navigation for lightbox (strictly within the opened section's photos)
  useEffect(() => {
    if (!lightbox) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') setLightbox(null);
      if (lightbox.items.length > 1) {
        if (e.key === 'ArrowLeft') {
          setLightbox((prev) =>
            prev ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length } : null
          );
        }
        if (e.key === 'ArrowRight') {
          setLightbox((prev) =>
            prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
          );
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  return (
    <main className="service-detail-page">
      <div className="hero">
        <div className="w">
          <div className="crumb">
            <Link href="/">Home</Link>/<Link href="/services">Services</Link>/<b>{activeTitle}</b>
          </div>
          <div className="eb">{pageData.eyebrow}</div>
          <h1>
            {leadingTitleWords}
            {lastTitleWord ? (
              <>
                {' '}
                <em>{lastTitleWord}</em>
              </>
            ) : null}
          </h1>
          <div className="hh">
            <p className="lead">{pageData.lead}</p>
            <div className="hs stats rvl">
              <div><b data-n={activeIncluded.length}>{activeIncluded.length}</b><span>{pageData.stat1Label}</span></div>
              <div><b data-n={activePhotos.length}>{activePhotos.length}</b><span>{pageData.stat2Label}</span></div>
              <div><b data-n={pageData.stat3Value}>{pageData.stat3Value}</b><span>{pageData.stat3Label}</span></div>
            </div>
          </div>
        </div>
      </div>

      <div className="mq">
        <div className="tr" id="tr">
          {Array(4).fill(activeMarquee).flat().map((w, i) => (
            <span key={i}>{w}</span>
          ))}
        </div>
      </div>

      <section>
        <div className="w">
          <div className="hd rvl">
            <div>
              <div className="eb">{pageData.includedEyebrow}</div>
              <h2>{pageData.includedTitle}</h2>
            </div>
            <p className="lead">{pageData.includedLead}</p>
          </div>
          <div className="inc">
            {activeIncluded.map((item, i) => (
              <div key={i} className="ic">
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our work */}
      <section className="work-showcase" id="our-work" aria-labelledby="work-heading">
        <div className="w">
          <div className="work-intro rvl">
            <div className="work-headline">
              <div className="eb">{pageData.workEyebrow}</div>
              <h2 id="work-heading">{pageData.workTitleLine1}<br /><em>{pageData.workTitleEm}</em></h2>
            </div>
            <div className="work-summary">
              <p>
                {pageData.workSummary}
              </p>
              <Link className="work-all" href="/portfolio">Explore our full portfolio <span aria-hidden="true">↗</span></Link>
            </div>
          </div>

          <div className="work-toolbar rvl">
            <div className="work-filters" id="work-filters" aria-label="Filter by space">
              {workCats.map((c) => (
                <button
                  key={c}
                  type="button"
                  suppressHydrationWarning
                  className={c === activeWorkCat ? 'active' : ''}
                  aria-pressed={c === activeWorkCat}
                  onClick={() => setActiveWorkCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <span className="work-tip">
              {useAutoSlider
                ? 'Auto-sliding Before & After every 3 seconds'
                : 'Drag ↔ handle to compare before & after'}
            </span>
          </div>

          <div className="work-cases" id="gal" aria-live="polite">
            {filteredGroups.map((group, visIdx) => {
              const isPair = group.items.length >= 2;
              return (
                <article
                  key={group.title}
                  className={`work-case ${visIdx % 2 === 1 ? 'is-reversed' : ''}`}
                >
                  <div className="work-case-copy">
                    <div>
                      <h3>{group.title}</h3>
                      <p className="work-case-desc">{getProjectSubtitle(svc.title, group.title)}</p>
                    </div>
                    <div className="work-case-actions">
                      <span className="work-case-count">
                        {group.items.length} {group.items.length === 1 ? 'photo' : 'photos'}
                        {isPair ? ' · Before & After' : ''}
                      </span>
                      <button
                        type="button"
                        suppressHydrationWarning
                        className="btn p work-case-btn"
                        onClick={() => openLightbox(group.items, group.items.length > 1 ? 1 : 0, group.title)}
                      >
                        View Full Size{' '}
                        <svg className="i">
                          <use href="#ar" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="work-case-media">
                    {isPair ? (
                      useAutoSlider ? (
                        <BeforeAfterAutoSlider
                          items={group.items}
                          title={group.title}
                          onEnlargeIdx={(localIdx) => openLightbox(group.items, localIdx, group.title)}
                        />
                      ) : (
                        <BeforeAfterFrame
                          beforeItem={group.items[0]}
                          afterItem={group.items[1]}
                          title={group.title}
                          onEnlarge={() => openLightbox(group.items, 1, group.title)}
                        />
                      )
                    ) : (
                      <figure
                        className="work-single-frame"
                        tabIndex={0}
                        role="button"
                        aria-label={`View ${group.title} photo in full size`}
                        onClick={() => openLightbox(group.items, 0, group.title)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openLightbox(group.items, 0, group.title);
                          }
                        }}
                      >
                        <img
                          src={group.items[0].url}
                          alt={`${group.title} decorating project`}
                          loading="lazy"
                        />
                        <span className="work-compare-enlarge" aria-hidden="true">⤢ Full size</span>
                      </figure>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="work-foot rvl">
            <span>{pageData.workFootNote}</span>
            <Link href="/portfolio">See more of our work <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>

      {/* Proven process */}
      <section className="service-process">
        <div className="w">
          <div className="hd rvl">
            <div>
              <div className="eb">{pageData.processEyebrow}</div>
              <h2>{pageData.processTitle}</h2>
            </div>
            <p className="lead">{pageData.processLead}</p>
          </div>
          <div className="steps rvl">
            {activeProcessSteps.map((st, idx) => (
              <div className="st" key={idx}>
                <h3>{st.title}</h3>
                <p>{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Made for every space & FAQs */}
      <section>
        <div className="w two">
          <div className="rvl">
            <div className="eb">{pageData.spacesEyebrow}</div>
            <h2>{pageData.spacesTitle}</h2>
            <div className="chp">
              {activeSpaces.map((sp, i) => (
                <span key={i}>{sp}</span>
              ))}
            </div>
          </div>
          <div className="rvl">
            <div className="eb">{pageData.faqsEyebrow}</div>
            {activeFaqs.map((faq, i) => (
              <details key={i} open={i === 0}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Trusted Brands */}
      <section>
        <div className="w">
          <div className="hd rvl">
            <div>
              <div className="eb">{pageData.brandsEyebrow}</div>
              <h2>{pageData.brandsTitle}</h2>
            </div>
            <p className="lead">{pageData.brandsLead}</p>
          </div>
          <div className="brands rvl">
            {activeBrands.map((brand, i) => (
              <span key={i}>{brand}</span>
            ))}
          </div>
        </div>
      </section>

      {/* More services */}
      <section className="band">
        <div className="w">
          <div className="hd rvl">
            <div>
              <div className="eb">{pageData.moreEyebrow}</div>
              <h2>{pageData.moreTitle}</h2>
            </div>
          </div>
          <div className="rel rvl">
            {otherServices.map((os) => {
              const linkUrl = os.slug === 'limewash-specialist' ? '/services/limewash-specialist' : `/services/${os.slug}`;
              return (
                <Link key={os.slug} className="rc" href={linkUrl}>
                  <h3>{os.title}</h3>
                  <span>
                    Explore{' '}
                    <svg className="i">
                      <use href="#ar" />
                    </svg>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Free quote form */}
      <section className="service-quote" id="contact">
        <div className="w">
          <div className="qt">
            <div className="rvl">
              <div className="eb">{pageData.quoteEyebrow}</div>
              <h2>{pageData.quoteTitlePrefix} <em>{pageData.quoteTitleEm}</em></h2>
              <p className="lead">
                {pageData.quoteLead}
              </p>
              <div className="ct">
                <div><svg className="i"><use href="#ph" /></svg>{company.phone1} / {company.phone2}</div>
                <div><svg className="i"><use href="#ml" /></svg>{company.email}</div>
                <div><svg className="i"><use href="#mp" /></svg>{company.address}</div>
              </div>
            </div>

            <form
              id="f"
              className="rvl"
              suppressHydrationWarning
              onSubmit={(e) => {
                e.preventDefault();
                if (!phoneVal.trim()) {
                  document.getElementById('p')?.focus();
                  return;
                }

                const s = document.getElementById('s')?.value || svc.title;
                const n = document.getElementById('n')?.value || '';
                const a = document.getElementById('a')?.value || '';
                const bd = document.getElementById('bd')?.value || '';

                fetch('/api/queries', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    name: n,
                    email: document.getElementById('em')?.value || '',
                    phone: phoneVal,
                    postcode: a,
                    service: s,
                    budget: bd,
                    source: `Service Page (${svc.title})`,
                  }),
                }).catch((err) => console.error('Error submitting query:', err));

                setFormSubmitted(true);
              }}
            >
              {!formSubmitted ? (
                <div id="fb" style={{ display: 'grid', gap: '16px' }}>
                  <div>
                    <label htmlFor="s">Service</label>
                    <select id="s" defaultValue={svc.title} suppressHydrationWarning>
                      {SERVICES.map((s) => (
                        <option key={s.slug}>{s.title}</option>
                      ))}
                      <option>Other / not sure</option>
                    </select>
                  </div>
                  <div className="f2c">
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
                  <div className="f2c">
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
                    Get my free quote{' '}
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

      {/* Lightbox (Scoped strictly to the active project section) */}
      <div
        className={`lb ${lightbox ? 'o' : ''}`}
        id="lb"
        onClick={(e) => {
          if (e.target.id === 'lb' || e.target.closest('.x')) {
            setLightbox(null);
          }
        }}
      >
        <button className="x" aria-label="Close" onClick={() => setLightbox(null)}>×</button>
        {lightbox && lightbox.items.length > 1 && (
          <button
            className="pv2"
            aria-label="Previous"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((prev) =>
                prev ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length } : null
              );
            }}
          >‹</button>
        )}
        {lightbox && lightbox.items[lightbox.index] && (
          <>
            <img
              src={lightbox.items[lightbox.index].url}
              alt={`${lightbox.title || lightbox.items[lightbox.index].label} decorating project`}
            />
            <div className="cap">
              {lightbox.title || lightbox.items[lightbox.index].label}
              {lightbox.items.length >= 2 ? ` · ${lightbox.index === 0 ? 'Before' : lightbox.index === 1 ? 'After' : `Photo ${lightbox.index + 1}`}` : ''}
              {lightbox.items.length > 1 && (
                <small>
                  {lightbox.index + 1} / {lightbox.items.length} · Browse with the arrows
                </small>
              )}
            </div>
          </>
        )}
        {lightbox && lightbox.items.length > 1 && (
          <button
            className="nx"
            aria-label="Next"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((prev) =>
                prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
              );
            }}
          >›</button>
        )}
      </div>
    </main>
  );
}

export default ServiceDetail;
