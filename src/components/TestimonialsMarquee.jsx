'use client';

import React, { useRef, useState, useEffect, useCallback, useImperativeHandle, forwardRef, useMemo } from 'react';

const SPEED_PX_PER_SEC = 55; // Silky smooth reading speed
const STEP_DURATION = 420; // 420ms luxury smooth glide for arrow buttons

// High-end luxury ease-out cubic for butter-smooth carousel glide
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const TestimonialsMarquee = forwardRef(function TestimonialsMarquee({ reviews = [] }, ref) {
  const wrapRef = useRef(null);
  const trackRef = useRef(null);

  const xRef = useRef(0);
  const singleSetWidthRef = useRef(0);
  const isPointerDownRef = useRef(false);
  const isDraggingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const pointerIdRef = useRef(null);
  const reducedMotionRef = useRef(false);

  // Smooth glide refs for Arrow button navigation (0 jerk, 100% smooth animation)
  const isSteppingRef = useRef(false);
  const stepStartXRef = useRef(0);
  const targetXRef = useRef(0);
  const stepStartTimeRef = useRef(0);

  const [isGrabbing, setIsGrabbing] = useState(false);

  // Ensure buffer set has at least 6 cards for wide screen coverage
  const cards = useMemo(() => {
    if (!reviews || reviews.length === 0) return [];
    let list = [...reviews];
    while (list.length < 6) {
      list = list.concat(reviews);
    }
    return list;
  }, [reviews]);

  // Measure exact sub-pixel set distance (Card 0 to Card N)
  const updateMetrics = useCallback(() => {
    if (!trackRef.current) return;
    const cardEls = trackRef.current.querySelectorAll('.testimonials-marquee-card');
    const N = cards.length;
    let setWidth = 0;

    if (cardEls.length >= 2 * N && cardEls[N] && cardEls[0]) {
      setWidth = cardEls[N].offsetLeft - cardEls[0].offsetLeft;
    }

    // Fallback: accounting for gap (scrollWidth has 3 sets and 3N-1 gaps)
    if (!setWidth || setWidth <= 0) {
      const trackEl = trackRef.current;
      const gap = trackEl ? parseFloat(getComputedStyle(trackEl).gap) || 18 : 18;
      setWidth = (trackRef.current.scrollWidth + gap) / 3;
    }

    if (setWidth > 0) {
      singleSetWidthRef.current = setWidth;

      // Initialize to start of Set 2 (middle buffer) if uninitialized
      if (xRef.current === 0) {
        xRef.current = -setWidth;
        trackRef.current.style.transform = `translate3d(${xRef.current}px, 0, 0)`;
      }
    }
  }, [cards.length]);

  // Expose smooth glide step function for external Arrow buttons
  useImperativeHandle(ref, () => ({
    step: (dir) => {
      const cardEls = trackRef.current?.querySelectorAll('.testimonials-marquee-card');
      let stepDist = 358;
      if (cardEls && cardEls.length >= 2) {
        stepDist = cardEls[1].offsetLeft - cardEls[0].offsetLeft;
      }
      const delta = (dir === 'left' ? stepDist : -stepDist);

      const currentPos = xRef.current;
      const newTarget = (isSteppingRef.current ? targetXRef.current : currentPos) + delta;

      stepStartXRef.current = currentPos;
      targetXRef.current = newTarget;
      stepStartTimeRef.current = performance.now();
      isSteppingRef.current = true;
    },
  }));

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotionRef.current = media.matches;
      const handleMediaChange = (e) => {
        reducedMotionRef.current = e.matches;
      };
      media.addEventListener('change', handleMediaChange);

      updateMetrics();
      window.addEventListener('resize', updateMetrics);

      let ro;
      if (typeof ResizeObserver !== 'undefined' && trackRef.current) {
        ro = new ResizeObserver(() => {
          updateMetrics();
        });
        ro.observe(trackRef.current);
      }

      let rafId;
      let lastTime = performance.now();
      let isInView = true;

      let io;
      if (typeof IntersectionObserver !== 'undefined' && wrapRef.current) {
        io = new IntersectionObserver(
          (entries) => {
            isInView = entries[0]?.isIntersecting ?? true;
            if (isInView) lastTime = performance.now();
          },
          { threshold: 0 }
        );
        io.observe(wrapRef.current);
      }

      const animate = (now) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        const setWidth = singleSetWidthRef.current;

        if (!isInView && !isSteppingRef.current && !isDraggingRef.current) {
          rafId = requestAnimationFrame(animate);
          return;
        }

        if (isDraggingRef.current) {
          // While dragging, direct pointer coordinates drive position
        } else if (isSteppingRef.current) {
          // Smooth glide transition when arrow buttons are clicked
          const elapsed = now - stepStartTimeRef.current;
          const progress = Math.min(elapsed / STEP_DURATION, 1);
          const eased = easeOutCubic(progress);

          let currentX = stepStartXRef.current + (targetXRef.current - stepStartXRef.current) * eased;

          if (progress >= 1) {
            isSteppingRef.current = false;
            currentX = targetXRef.current;
          }

          // Seamless infinite wrap during smooth glide
          if (setWidth > 0) {
            while (currentX <= -2 * setWidth) {
              currentX += setWidth;
              stepStartXRef.current += setWidth;
              targetXRef.current += setWidth;
            }
            while (currentX >= 0) {
              currentX -= setWidth;
              stepStartXRef.current -= setWidth;
              targetXRef.current -= setWidth;
            }
          }

          xRef.current = currentX;
          if (trackRef.current) {
            trackRef.current.style.transform = `translate3d(${currentX}px, 0, 0)`;
          }
        } else if (!isHoveredRef.current && !reducedMotionRef.current) {
          // Continuous seamless right-to-left scrolling
          xRef.current -= SPEED_PX_PER_SEC * dt;

          if (setWidth > 0) {
            while (xRef.current <= -2 * setWidth) {
              xRef.current += setWidth;
            }
            while (xRef.current >= 0) {
              xRef.current -= setWidth;
            }
          }

          if (trackRef.current) {
            trackRef.current.style.transform = `translate3d(${xRef.current}px, 0, 0)`;
          }
        }

        rafId = requestAnimationFrame(animate);
      };

      rafId = requestAnimationFrame(animate);

      return () => {
        cancelAnimationFrame(rafId);
        if (io) io.disconnect();
        window.removeEventListener('resize', updateMetrics);
        media.removeEventListener('change', handleMediaChange);
        if (ro) ro.disconnect();
      };
    }
  }, [cards, updateMetrics]);

  // Pointer Drag Handlers
  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;

    isPointerDownRef.current = true;
    isDraggingRef.current = false;
    hasDraggedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = xRef.current;
    pointerIdRef.current = e.pointerId;
  };

  const handlePointerMove = (e) => {
    if (!isPointerDownRef.current) return;

    const dx = e.clientX - dragStartXRef.current;

    if (!isDraggingRef.current) {
      if (Math.abs(dx) > 6) {
        isDraggingRef.current = true;
        hasDraggedRef.current = true;
        setIsGrabbing(true);
        isSteppingRef.current = false; // Cancel any active arrow step glide
        if (e.currentTarget && e.currentTarget.setPointerCapture && pointerIdRef.current !== null) {
          try {
            e.currentTarget.setPointerCapture(pointerIdRef.current);
          } catch {}
        }
      } else {
        return;
      }
    }

    let nextX = dragStartOffsetRef.current + dx;
    const setWidth = singleSetWidthRef.current;

    if (setWidth > 0) {
      while (nextX <= -2 * setWidth) {
        nextX += setWidth;
        dragStartOffsetRef.current += setWidth;
      }
      while (nextX >= 0) {
        nextX -= setWidth;
        dragStartOffsetRef.current -= setWidth;
      }
    }

    xRef.current = nextX;
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${nextX}px, 0, 0)`;
    }
  };

  const handlePointerUp = (e) => {
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;

    if (e.currentTarget && e.currentTarget.releasePointerCapture && pointerIdRef.current !== null) {
      try {
        e.currentTarget.releasePointerCapture(pointerIdRef.current);
      } catch {}
    }
    pointerIdRef.current = null;

    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      setIsGrabbing(false);
      setTimeout(() => {
        hasDraggedRef.current = false;
      }, 120);
    } else {
      hasDraggedRef.current = false;
      setIsGrabbing(false);
    }
  };

  const handlePointerCancel = (e) => {
    handlePointerUp(e);
  };

  const handleClickCapture = (e) => {
    if (hasDraggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
  };

  const handleMouseLeave = (e) => {
    isHoveredRef.current = false;
    if (isDraggingRef.current) {
      handlePointerUp(e);
    }
  };

  if (!cards || cards.length === 0) return null;

  const renderCard = (rev, idx, prefix, isDuplicate) => {
    const bg = '#FFFFFF';

    return (
      <figure
        key={`${prefix}-${rev.id || rev.n || idx}-${idx}`}
        className="testimonials-marquee-card"
        style={{
          background: bg,
          width: '340px',
          minWidth: '340px',
          maxWidth: '340px',
          flex: '0 0 340px',
          minHeight: '310px',
          height: 'auto',
          padding: '24px 22px 20px',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          borderRadius: '20px',
          gap: '14px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
          boxShadow: '0 1px 0 rgba(0, 0, 0, .05), 0 8px 18px -12px rgba(0, 0, 0, .18)',
        }}
        aria-hidden={isDuplicate ? 'true' : undefined}
      >
        <div className="ts">★★★★★</div>
        <blockquote style={{ margin: 0, fontSize: '0.94rem', lineHeight: 1.55, color: '#374151' }}>“{rev.q}”</blockquote>
        <figcaption style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: 'auto' }}>
          <span className="av">{(rev.n || 'C').split(' ').map((x) => x[0]).join('')}</span>
          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.3 }}>
            <b>{rev.n}</b>
            <small>{rev.l}</small>
          </span>
        </figcaption>
      </figure>
    );
  };

  return (
    <div
      ref={wrapRef}
      className={`testimonials-marquee-wrap ${isGrabbing ? 'is-dragging' : ''}`}
      style={{ width: '100%', overflow: 'hidden', position: 'relative' }}
      aria-label="What our clients say interactive marquee"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onClickCapture={handleClickCapture}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={trackRef}
        className="testimonials-marquee-track"
        style={{ display: 'flex', width: 'max-content', gap: '18px', alignItems: 'stretch' }}
      >
        {/* Set 1: Pre-buffer for dragging backwards */}
        {cards.map((rev, i) => renderCard(rev, i, 'pre', true))}

        {/* Set 2: Primary active cards */}
        {cards.map((rev, i) => renderCard(rev, i, 'main', false))}

        {/* Set 3: Post-buffer for continuous forward scrolling */}
        {cards.map((rev, i) => renderCard(rev, i, 'post', true))}
      </div>
    </div>
  );
});

export default TestimonialsMarquee;
