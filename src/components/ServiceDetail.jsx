'use client';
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

  // Gallery filter & lightbox state
  const [activeWorkCat, setActiveWorkCat] = useState('All spaces');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  // Form submission state
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [phoneVal, setPhoneVal] = useState('');

  useEffect(() => {
    setActiveWorkCat('All spaces');
  }, [svc.slug]);

  // Gallery categories & grouped Before/After project showcases
  const projectGroups = [];
  const groupMap = new Map();
  svc.photos.forEach((photo, index) => {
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

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (lightboxIdx === null) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) => (prev - 1 + svc.photos.length) % svc.photos.length);
      }
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev + 1) % svc.photos.length);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, svc.photos.length]);

  // Related other services
  const otherServices = SERVICES.filter((s) => s.slug !== svc.slug).slice(0, 3);
  const titleParts = (svc.title || '').trim().split(/\s+/);
  const lastTitleWord = titleParts.length > 1 ? titleParts.pop() : '';
  const leadingTitleWords = titleParts.join(' ');

  return (
    <main className="service-detail-page">
      <div className="hero">
        <div className="w">
          <div className="crumb">
            <Link href="/">Home</Link>/<Link href="/services">Services</Link>/<b>{svc.title}</b>
          </div>
          <div className="eb">Specialist {svc.title.toLowerCase()}</div>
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
            <p className="lead">{svc.desc}</p>
            <div className="hs stats rvl">
              <div><b data-n={svc.included.length}>0</b><span>Key inclusions</span></div>
              <div><b data-n={svc.photos.length}>0</b><span>Real photos</span></div>
              <div><b data-n="28">0</b><span>Years of experience</span></div>
            </div>
          </div>
        </div>
      </div>

      <div className="mq">
        <div className="tr" id="tr">
          {Array(4).fill(svc.marqueeWords).flat().map((w, i) => (
            <span key={i}>{w}</span>
          ))}
        </div>
      </div>

      <section>
        <div className="w">
          <div className="hd rvl">
            <div>
              <div className="eb">What’s included</div>
              <h2>Everything, handled.</h2>
            </div>
            <p className="lead">{svc.title} from our certified team, from first look to final walk-through.</p>
          </div>
          <div className="inc">
            {svc.included.map((item, i) => (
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
              <div className="eb">Our work</div>
              <h2 id="work-heading">The difference<br /><em>is in the details.</em></h2>
            </div>
            <div className="work-summary">
              <p>Real spaces, real transformations. Slide between before and after results, or enlarge any project photo.</p>
              <Link className="work-all" href="/portfolio">Explore our full portfolio <span aria-hidden="true">↗</span></Link>
            </div>
          </div>

          <div className="work-toolbar rvl">
            <div className="work-filters" id="work-filters" aria-label="Filter by space">
              {workCats.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={c === activeWorkCat ? 'active' : ''}
                  aria-pressed={c === activeWorkCat}
                  onClick={() => setActiveWorkCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <span className="work-tip">Drag ↔ handle to compare before &amp; after</span>
          </div>

          <div className="work-cases" id="gal" aria-live="polite">
            {filteredGroups.map((group, visIdx) => {
              const isPair = group.items.length >= 2;
              const primaryItem = group.items[1] || group.items[0];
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
                        className="btn p work-case-btn"
                        onClick={() => setLightboxIdx(primaryItem.index)}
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
                      <BeforeAfterFrame
                        beforeItem={group.items[0]}
                        afterItem={group.items[1]}
                        title={group.title}
                        onEnlarge={() => setLightboxIdx(group.items[1].index)}
                      />
                    ) : (
                      <figure
                        className="work-single-frame"
                        tabIndex={0}
                        role="button"
                        aria-label={`View ${group.title} photo in full size`}
                        onClick={() => setLightboxIdx(group.items[0].index)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setLightboxIdx(group.items[0].index);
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
            <span>Thoughtful preparation. A beautiful finish.</span>
            <Link href="/portfolio">See more of our work <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>

      {/* Proven process */}
      <section className="service-process">
        <div className="w">
          <div className="hd rvl">
            <div>
              <div className="eb">How it works</div>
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

      {/* Made for every space & FAQs */}
      <section>
        <div className="w two">
          <div className="rvl">
            <div className="eb">Perfect for</div>
            <h2>Made for every space.</h2>
            <div className="chp">
              {svc.spaces.map((sp, i) => (
                <span key={i}>{sp}</span>
              ))}
            </div>
          </div>
          <div className="rvl">
            <div className="eb">FAQs</div>
            {svc.faqs.map((faq, i) => (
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
              <div className="eb">Trusted brands</div>
              <h2>Brands we use.</h2>
            </div>
            <p className="lead">We partner with industry-leading manufacturers for premium quality, exceptional durability and a flawless finish.</p>
          </div>
          <div className="brands rvl">
            {BRANDS.map((brand, i) => (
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
              <div className="eb">More services</div>
              <h2>Keep exploring.</h2>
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
              <div className="eb">Free quote</div>
              <h2>Let’s talk <em>{cleanSlug.split('-')[0]}.</em></h2>
              <p className="lead">
                No job is too small or too big. Tell us your idea and we’ll reply with expert advice and a fair quote within 24 hours.
              </p>
              <div className="ct">
                <div><svg className="i"><use href="#ph" /></svg>07309 092376 / 02034 880652</div>
                <div><svg className="i"><use href="#ml" /></svg>contact@ar-mattandgloss-decorators.com</div>
                <div><svg className="i"><use href="#mp" /></svg>23 Church Road, Richmond, Surrey TW9 2QA</div>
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
          className="pv2"
          aria-label="Previous"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIdx((lightboxIdx - 1 + svc.photos.length) % svc.photos.length);
          }}
        >‹</button>
        {lightboxIdx !== null && (
          <>
            <img src={svc.photos[lightboxIdx][0]} alt="" />
            <div className="cap">
              {svc.photos[lightboxIdx][1]}
              <small>Browse with the arrows</small>
            </div>
          </>
        )}
        <button
          className="nx"
          aria-label="Next"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIdx((lightboxIdx + 1) % svc.photos.length);
          }}
        >›</button>
      </div>
    </main>
  );
}

export default ServiceDetail;
