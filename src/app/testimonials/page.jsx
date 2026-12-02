'use client';

import { usePageSettings } from '@/hooks/usePageSettings';
import { DEFAULT_TESTIMONIALS_PAGE } from '@/lib/pageDefaults';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePageStyle } from '@/hooks/usePageStyle';
import { useReveal } from '@/hooks/useReveal';
import {
  TESTIMONIALS,
  TESTIMONIAL_LOCATIONS,
  TESTIMONIAL_PHRASES
} from '@/data/testimonialsData';

const REVIEW_CATEGORIES = ['All', 'Interior', 'Exterior', 'Cabinets', 'Commercial', 'Colour advice'];
const SWAP_DURATION_MS = 230;
const DRAG_THRESHOLD_PX = 64;

export function Testimonials() {
  usePageStyle('/assets/css/testimonials.css');
  useReveal();

  const [reviewsList, setReviewsList] = useState(TESTIMONIALS);
  const [curCategory, setCurCategory] = useState('All');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [phoneVal, setPhoneVal] = useState('');

  // Interactive card-swap deck state
  const [activeIdx, setActiveIdx] = useState(0);
  const [swapState, setSwapState] = useState(null); // { outIdx, dir: 'next' | 'prev' }
  const [dragState, setDragState] = useState({ active: false, dx: 0, dy: 0 });
  const swapTimerRef = useRef(null);
  const dragStartRef = useRef({ x: 0, y: 0, moved: false, pointerId: null });

  useEffect(() => {
    fetch('/api/reviews')
      .then((r) => r.json())
      .then((j) => {
        if (j.success && j.reviews?.length) {
          const activeOnly = j.reviews.filter((r) => r.active !== false);
          if (activeOnly.length) {
            setReviewsList(activeOnly);
          }
        }
      })
      .catch((e) => console.error(e));
  }, []);

  const featured = reviewsList[0] || TESTIMONIALS[0];
  const wallReviews = reviewsList.slice(1);
  const filteredReviews = wallReviews.filter(
    (r) => curCategory === 'All' || (r.t && r.t.includes(curCategory))
  );

  // Reset deck index cleanly when category or loaded reviews change
  useEffect(() => {
    clearTimeout(swapTimerRef.current);
    setSwapState(null);
    setDragState({ active: false, dx: 0, dy: 0 });
    setActiveIdx(0);
  }, [curCategory, reviewsList.length]);

  useEffect(() => {
    return () => clearTimeout(swapTimerRef.current);
  }, []);

  const triggerSwap = useCallback((dir = 'next', specificIdx = null) => {
    const count = filteredReviews.length;
    if (count <= 1 || swapState) return;

    const nextIdx =
      specificIdx !== null
        ? ((specificIdx % count) + count) % count
        : dir === 'next'
          ? (activeIdx + 1) % count
          : (activeIdx - 1 + count) % count;

    if (nextIdx === activeIdx) return;

    setDragState({ active: false, dx: 0, dy: 0 });
    setSwapState({ outIdx: activeIdx, dir });

    clearTimeout(swapTimerRef.current);
    swapTimerRef.current = setTimeout(() => {
      setActiveIdx(nextIdx);
      setSwapState(null);
    }, SWAP_DURATION_MS);
  }, [filteredReviews.length, swapState, activeIdx]);

  const handlePointerDown = (e) => {
    if (filteredReviews.length <= 1 || swapState) return;
    if (e.button !== undefined && e.button !== 0) return;

    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      moved: false,
      pointerId: e.pointerId
    };
    setDragState({ active: true, dx: 0, dy: 0 });

    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
    }
  };

  const handlePointerMove = (e) => {
    if (!dragState.active) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      dragStartRef.current.moved = true;
    }
    setDragState({ active: true, dx, dy });
  };

  const finishDrag = (e) => {
    if (!dragState.active) return;
    const dx = dragState.dx;
    const wasMoved = dragStartRef.current.moved;

    if (e.currentTarget.releasePointerCapture && dragStartRef.current.pointerId !== null) {
      try {
        e.currentTarget.releasePointerCapture(dragStartRef.current.pointerId);
      } catch {}
    }

    setDragState({ active: false, dx: 0, dy: 0 });

    if (Math.abs(dx) >= DRAG_THRESHOLD_PX) {
      triggerSwap(dx < 0 ? 'next' : 'prev');
    } else if (!wasMoved) {
      triggerSwap('next');
    }
  };

  const cancelDrag = (e) => {
    if (!dragState.active) return;
    if (e.currentTarget.releasePointerCapture && dragStartRef.current.pointerId !== null) {
      try {
        e.currentTarget.releasePointerCapture(dragStartRef.current.pointerId);
      } catch {}
    }
    setDragState({ active: false, dx: 0, dy: 0 });
  };

  const getCategoryCount = (t) => {
    if (t === 'All') return wallReviews.length;
    return wallReviews.filter((r) => r.t && r.t.includes(t)).length;
  };

  const getInitials = (name) => (name || 'C').split(' ').map((x) => x[0]).join('');

  const { pageData, company } = usePageSettings('testimonialsPage', DEFAULT_TESTIMONIALS_PAGE);
  const phrasesList = Array.isArray(pageData.phrases) && pageData.phrases.length > 0 ? pageData.phrases : TESTIMONIAL_PHRASES;

  const safeActiveIdx = filteredReviews.length ? activeIdx % filteredReviews.length : 0;
  const deckCount = filteredReviews.length;

  return (
    <main className="testimonials-page">
      <div className="hero">
        <div className="bq" aria-hidden="true">“</div>
        <div className="w">
          <div className="crumb">
            <Link href="/">Home</Link>/<b>Testimonials</b>
          </div>
          <div className="eb">{pageData.eyebrow}</div>
          <h1>{pageData.titlePrefix} <span>{pageData.titleHighlight}</span> {pageData.titleSuffix}</h1>
          <p className="lead">
            {pageData.lead}
          </p>
          <div className="stats rvl" id="stats">
            <div className="sc">
              <div className="ring">
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="44" fill="none" stroke="#E5E7EB" strokeWidth="9" />
                  <circle
                    className="v"
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="#8F9C95"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray="276.5"
                    strokeDashoffset="276.5"
                    style={{ '--o': '5.5' }}
                    transform="rotate(-90 50 50)"
                  />
                </svg>
              </div>
              <div>
                <span className="stx">★★★★★</span>
                <b>{pageData.stat1Value}</b>
                <span>{pageData.stat1Label}</span>
              </div>
            </div>

            <div className="sc">
              <div className="ring">
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="44" fill="none" stroke="#E5E7EB" strokeWidth="9" />
                  <circle
                    className="v"
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="#8F9C95"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray="276.5"
                    strokeDashoffset="276.5"
                    style={{ '--o': '30' }}
                    transform="rotate(-90 50 50)"
                  />
                </svg>
              </div>
              <div>
                <b data-n={pageData.stat2Value}>0</b>
                <span>{pageData.stat2Label}</span>
              </div>
            </div>

            <div className="sc">
              <div className="ring">
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="44" fill="none" stroke="#E5E7EB" strokeWidth="9" />
                  <circle
                    className="v"
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="#8F9C95"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray="276.5"
                    strokeDashoffset="276.5"
                    style={{ '--o': '8.3' }}
                    transform="rotate(-90 50 50)"
                  />
                </svg>
              </div>
              <div>
                <b data-n={pageData.stat3Value} data-s="%">0</b>
                <span>{pageData.stat3Label}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mq">
        <div className="tr" id="tr">
          {Array(4).fill(phrasesList).flat().map((ph, i) => (
            <span key={i}>{ph}</span>
          ))}
        </div>
      </div>

      <section>
        <div className="w">
          <div className="ft rvl" id="ft">
            <div className="qm">“</div>
            <div>
              <div className="st">★★★★★</div>
              <blockquote>{featured.q}</blockquote>
              <div className="who">
                <span className="av">{getInitials(featured.n)}</span>
                <span>
                  <b>{featured.n}</b>
                  <small>{featured.l}</small>
                </span>
              </div>
              <span className="tag">Featured review</span>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="w">
          <div className="hd rvl">
            <div>
              <div className="eb">{pageData.wallEyebrow}</div>
              <h2>{pageData.wallTitle}</h2>
            </div>
            <p className="lead">{pageData.wallLead}</p>
          </div>

          <div className="chips rvl" id="chips">
            {REVIEW_CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={cat === curCategory ? 'on' : ''}
                onClick={() => setCurCategory(cat)}
              >
                {cat}
                <small>{getCategoryCount(cat)}</small>
              </button>
            ))}
          </div>

          {deckCount === 0 ? (
            <div className="tc-empty">
              <p>No client reviews match this category yet.</p>
              <button type="button" className="btn p" onClick={() => setCurCategory('All')}>
                Show all reviews
              </button>
            </div>
          ) : (
            <div className="review-swap-stage" id="wall">
              <div className="review-swap-panel">
                <div className="swap-meta">
                  <span className="swap-count">
                    {String(safeActiveIdx + 1).padStart(2, '0')} / {String(deckCount).padStart(2, '0')}
                  </span>
                  {filteredReviews[safeActiveIdx]?.t?.length > 0 && (
                    <div className="swap-tags">
                      {filteredReviews[safeActiveIdx].t.map((tag, ti) => (
                        <span key={ti}>{tag}</span>
                      ))}
                    </div>
                  )}
                </div>

                <p className="swap-hint">
                  Drag the card sideways, click a card behind, or press Swap to flip through reviews.
                </p>

                <div className="swap-controls">
                  <button
                    type="button"
                    className="swap-btn"
                    aria-label="Previous review"
                    disabled={deckCount <= 1}
                    onClick={() => triggerSwap('prev')}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="btn p swap-next"
                    disabled={deckCount <= 1}
                    onClick={() => triggerSwap('next')}
                  >
                    Swap review →
                  </button>
                </div>

                {deckCount > 1 && (
                  <>
                    <div className="swap-dots" aria-label="Choose review">
                      {filteredReviews.map((rev, idx) => (
                        <button
                          key={`dot-${rev.n}-${idx}`}
                          type="button"
                          className={idx === safeActiveIdx ? 'on' : ''}
                          aria-label={`View review by ${rev.n}`}
                          onClick={() => triggerSwap(idx > safeActiveIdx ? 'next' : 'prev', idx)}
                        />
                      ))}
                    </div>

                    <div className="swap-names">
                      {filteredReviews.map((rev, idx) => (
                        <button
                          key={`pick-${rev.n}-${idx}`}
                          type="button"
                          className={idx === safeActiveIdx ? 'on' : ''}
                          onClick={() => triggerSwap(idx > safeActiveIdx ? 'next' : 'prev', idx)}
                        >
                          {rev.n}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div
                className="review-deck"
                role="region"
                aria-roledescription="carousel"
                aria-label="Client reviews card deck"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') triggerSwap('next');
                  if (e.key === 'ArrowLeft') triggerSwap('prev');
                }}
              >
                {filteredReviews.map((r, i) => {
                  const slot = (i - safeActiveIdx + deckCount) % deckCount;
                  const isFront = slot === 0;
                  const isExiting = swapState && swapState.outIdx === i;
                  const slotClass =
                    slot === 0
                      ? 'is-slot-0'
                      : slot === 1
                        ? 'is-slot-1'
                        : slot === 2
                          ? 'is-slot-2'
                          : slot === 3
                            ? 'is-slot-3'
                            : 'is-slot-back';
                  const exitClass = isExiting
                    ? swapState.dir === 'prev'
                      ? 'is-exiting-prev'
                      : 'is-exiting-next'
                    : '';

                  const dragStyle =
                    isFront && dragState.active
                      ? {
                          transform: `translate3d(${dragState.dx}px, ${Math.min(Math.max(dragState.dy * 0.25, -36), 36)}px, 0) rotate(${dragState.dx * 0.045}deg)`,
                          transition: 'none',
                          cursor: 'grabbing'
                        }
                      : undefined;

                  return (
                    <figure
                      key={`${r.n}-${i}`}
                      className={`tc-card ${slotClass} ${exitClass}`}
                      style={dragStyle}
                      data-t={(r.t || []).join('|')}
                      aria-hidden={!isFront}
                      onPointerDown={isFront ? handlePointerDown : undefined}
                      onPointerMove={isFront ? handlePointerMove : undefined}
                      onPointerUp={isFront ? finishDrag : undefined}
                      onPointerCancel={isFront ? cancelDrag : undefined}
                      onClick={!isFront ? () => triggerSwap('next', i) : undefined}
                    >
                      <div className="tc-top">
                        <div className="st">★★★★★</div>
                        <span className="qq" aria-hidden="true">““</span>
                      </div>

                      <blockquote>“{r.q}”</blockquote>

                      <div className="tc-foot">
                        <div className="who">
                          <span className="av">{getInitials(r.n)}</span>
                          <span>
                            <b>{r.n}</b>
                            <small>{r.l}</small>
                          </span>
                        </div>
                        {isFront && deckCount > 1 && (
                          <span className="tc-drag-cue" aria-hidden="true">
                            Swap ⇄
                          </span>
                        )}
                      </div>
                    </figure>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="testimonials-areas">
        <div className="w">
          <div className="hd rvl">
            <div>
              <div className="eb">{pageData.areasEyebrow}</div>
              <h2>{pageData.areasTitle}</h2>
            </div>
            <p className="lead">
              {pageData.areasLead}
            </p>
          </div>
          <div className="ar rvl" id="ar">
            {TESTIMONIAL_LOCATIONS.map((loc, i) => (
              <span key={i}>{loc}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="testimonials-quote" id="contact">
        <div className="w">
          <div className="qt">
            <div className="rvl">
              <div className="eb">{pageData.quoteEyebrow}</div>
              <h2>{pageData.quoteTitlePrefix} <em>{pageData.quoteTitleEm}</em></h2>
              <p className="lead">
                {pageData.quoteLead}
              </p>
              <div className="ct">
                <div>
                  <svg className="i"><use href="#ph" /></svg>{company.phone1} / {company.phone2}
                </div>
                <div>
                  <svg className="i"><use href="#ml" /></svg>{company.email}
                </div>
                <div>
                  <svg className="i"><use href="#mp" /></svg>{company.address}
                </div>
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
                setFormSubmitted(true);
              }}
            >
              {!formSubmitted ? (
                <div id="fb" style={{ display: 'grid', gap: '16px' }}>
                  <div>
                    <label htmlFor="s">Service</label>
                    <select id="s" suppressHydrationWarning>
                      <option>Interior Painting</option>
                      <option>Exterior Painting</option>
                      <option>Limewash Specialist</option>
                      <option>Decorative Finishes</option>
                      <option>Spray Refinishing</option>
                      <option>Commercial Painting</option>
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
    </main>
  );
}

export default Testimonials;
