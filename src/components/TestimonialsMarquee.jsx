'use client';

import React, { useRef, useState, useEffect, useCallback, useImperativeHandle, forwardRef, useMemo } from 'react';

const SPEED_PX_PER_SEC = 50; // smooth luxury reading speed

const CARD_PALETTE = ['var(--butter)', 'var(--mist)', 'var(--peach)'];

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

  const [isGrabbing, setIsGrabbing] = useState(false);

  // Ensure each set has at least 8 cards so the buffer width exceeds wide screens (>2900px)
  const baseList = useMemo(() => {
    if (!reviews || reviews.length === 0) return [];
    let list = [...reviews];
    while (list.length < 8) {
      list = list.concat(reviews);
    }
    return list;
  }, [reviews]);

  // Measure exact DOM offset distance between Set 1 and Set 2
  const updateMetrics = useCallback(() => {
    if (!trackRef.current || baseList.length === 0) return;
    const cards = trackRef.current.querySelectorAll('.testimonials-marquee-card');
    const M = baseList.length;

    if (cards.length >= 2 * M) {
      // Sub-pixel exact distance from Card 0 to Card M (accounting for card width + gap)
      const exactSetWidth = cards[M].offsetLeft - cards[0].offsetLeft;
      if (exactSetWidth > 0) {
        singleSetWidthRef.current = exactSetWidth;

        // Initialize to start of Set 2 (middle buffer) if uninitialized
        if (xRef.current === 0) {
          xRef.current = -exactSetWidth;
        } else {
          // Normalize position within [-2*exactSetWidth, -exactSetWidth] without jumping
          while (xRef.current <= -2 * exactSetWidth) {
            xRef.current += exactSetWidth;
          }
          while (xRef.current >= 0) {
            xRef.current -= exactSetWidth;
          }
        }
        trackRef.current.style.transform = `translate3d(${xRef.current}px, 0, 0)`;
      }
    }
  }, [baseList.length]);

  // Expose step function for external Arrow buttons
  useImperativeHandle(ref, () => ({
    step: (dir) => {
      const setWidth = singleSetWidthRef.current;
      const cardEl = trackRef.current?.querySelector('.testimonials-marquee-card');
      const stepDist = cardEl ? (cardEl.offsetWidth + 24) : 364;

      let nextX = xRef.current + (dir === 'left' ? stepDist : -stepDist);

      if (setWidth > 0) {
        while (nextX <= -2 * setWidth) nextX += setWidth;
        while (nextX >= 0) nextX -= setWidth;
      }

      xRef.current = nextX;
      if (trackRef.current) {
        trackRef.current.style.transition = 'transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)';
        trackRef.current.style.transform = `translate3d(${nextX}px, 0, 0)`;
        setTimeout(() => {
          if (trackRef.current) {
            trackRef.current.style.transition = '';
          }
        }, 400);
      }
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
      const frameId = requestAnimationFrame(updateMetrics);
      window.addEventListener('resize', updateMetrics);

      let rafId;
      let lastTime = performance.now();

      const animate = (now) => {
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        // Auto-scroll runs when NOT dragging, NOT hovered, and reduced motion is off
        if (!isDraggingRef.current && !isHoveredRef.current && !reducedMotionRef.current) {
          xRef.current -= SPEED_PX_PER_SEC * dt;

          const setWidth = singleSetWidthRef.current;
          if (setWidth > 0) {
            // Mathematically seamless wrap (twin cards are identical pixel-for-pixel)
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
        cancelAnimationFrame(frameId);
        window.removeEventListener('resize', updateMetrics);
        media.removeEventListener('change', handleMediaChange);
      };
    }
  }, [baseList, updateMetrics]);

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

  if (!reviews || reviews.length === 0) return null;

  const renderCard = (rev, idx, prefix, isDuplicate) => {
    const bg = (rev.c && rev.c !== '#E4EDCF' && rev.c !== '#FFFFFF')
      ? rev.c
      : CARD_PALETTE[idx % CARD_PALETTE.length];

    return (
      <figure
        key={`${prefix}-${rev.id || rev.n || idx}-${idx}`}
        className="tc testimonials-marquee-card"
        style={{ background: bg }}
        aria-hidden={isDuplicate ? 'true' : undefined}
      >
        <div className="ts">★★★★★</div>
        <blockquote>“{rev.q}”</blockquote>
        <figcaption>
          <span className="av">{(rev.n || 'C').split(' ').map((x) => x[0]).join('')}</span>
          <span><b>{rev.n}</b><small>{rev.l}</small></span>
        </figcaption>
      </figure>
    );
  };

  return (
    <div
      ref={wrapRef}
      className={`testimonials-marquee-wrap ${isGrabbing ? 'is-dragging' : ''}`}
      aria-label="What our clients say interactive marquee"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onClickCapture={handleClickCapture}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={trackRef} className="testimonials-marquee-track">
        {/* Set 1: Pre-buffer for dragging backwards */}
        {baseList.map((rev, i) => renderCard(rev, i, 'pre', true))}

        {/* Set 2: Primary active cards */}
        {baseList.map((rev, i) => renderCard(rev, i, 'main', false))}

        {/* Set 3: Post-buffer for continuous forward scrolling */}
        {baseList.map((rev, i) => renderCard(rev, i, 'post', true))}
      </div>
    </div>
  );
});

export default TestimonialsMarquee;
