'use client';

import { usePageSettings } from '@/hooks/usePageSettings';
import { DEFAULT_LIMEWASH_PAGE } from '@/lib/pageDefaults';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePageStyle } from '@/hooks/usePageStyle';
import { useReveal } from '@/hooks/useReveal';
import { HOSTINGER_CDN } from '@/data/servicesData';

const SWAP_DURATION_MS = 230;
const DRAG_THRESHOLD_PX = 64;

const TONES = [
  ['#EDE6D8', 'Chalk'],
  ['#E3D5BD', 'Sand'],
  ['#D5DDC8', 'Sage'],
  ['#E0B49C', 'Clay'],
  ['#EBC7C7', 'Blush'],
  ['#C9CED2', 'Stone'],
  ['#D8987A', 'Terracotta']
];

const LIMEWASH_PROJECTS = [
  { title: 'Living Room', cat: 'Living Room', id: 'a2f43ef3240891d05938cfedf1458688' },
  { title: 'Living Room', cat: 'Living Room', id: 'b78ec449018a4e1363436e56dd17d2ec' },
  { title: 'Living Room', cat: 'Living Room', id: 'd989d73633dd121a1262499747d1209c' },
  { title: 'Dining Room', cat: 'Dining & Kitchen', id: '36d413c2ff0abd9cf6a48a8a2f291a09' },
  { title: 'Bedroom', cat: 'Bedroom', id: '93e80699e3b2e9866d09f66d6f91ac2d' },
  { title: 'Bedroom', cat: 'Bedroom', id: '02ac1faab876af6a8c54ab2c80c6e43a' },
  { title: 'Staircase and Hallway', cat: 'Hallways & Stairs', id: 'ea6b95ffcf9ee5c24f080e8de878cc91' },
  { title: 'Kitchen', cat: 'Dining & Kitchen', id: 'f0296861a850877108abc71c7fa50ecc' },
  { title: 'Hallway', cat: 'Hallways & Stairs', id: '81da4bd1b28e3c115815e26fe187cbbd' },
  { title: 'Hallway', cat: 'Hallways & Stairs', id: 'b5aa80d009bcab882a484d583cf34f97' }
];

const GALLERY_CATS = ['All', 'Living Room', 'Bedroom', 'Hallways & Stairs', 'Dining & Kitchen'];

const SPACES = [
  ['Living rooms', 'Create a warm, sophisticated and welcoming atmosphere.'],
  ['Reception rooms', 'Make a lasting impression with elegant decorative finishes.'],
  ['Bedrooms', 'Introduce soft, calming tones and beautiful natural wall textures.'],
  ['Dining rooms', 'Create an attractive backdrop for contemporary or traditional interiors.'],
  ['Kitchens', 'Bring warmth and character to the heart of your home.'],
  ['Hallways and corridors', 'Bring character and individuality to transitional spaces.'],
  ['Bathrooms', 'Create a calming space with natural texture and subtle tonal variation. Ask us about suitable finishes for areas exposed to moisture.'],
  ['Feature walls', 'Add depth and visual interest to selected walls.'],
  ['Commercial interiors', 'Enhance offices, boutiques, restaurants, salons and hospitality spaces.']
];

function hexToRgb(c) {
  return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)];
}

function clampByte(v) {
  return Math.max(0, Math.min(255, v | 0));
}

export function LimewashSpecialist() {
  usePageStyle('/assets/css/limewash-specialist.css');
  useReveal();

  // Canvas Limewash brush state
  const [activeToneIdx, setActiveToneIdx] = useState(0);
  const activeToneIdxRef = useRef(0);
  const canvasRef = useRef(null);
  const heroRef = useRef(null);
  const ringRef = useRef(null);
  const animRef = useRef(null);

  // Gallery card-swap deck state
  const [curGalleryCat, setCurGalleryCat] = useState('All');
  const [deckIdx, setDeckIdx] = useState(0);
  const [swapState, setSwapState] = useState(null); // { outIdx, dir: 'next' | 'prev' }
  const [dragState, setDragState] = useState({ active: false, dx: 0, dy: 0 });
  const swapTimerRef = useRef(null);
  const dragStartRef = useRef({ x: 0, y: 0, moved: false, pointerId: null });
  const [lightboxIdx, setLightboxIdx] = useState(null);

  // Room focus state
  const [selectedRoom, setSelectedRoom] = useState(0);
  const [spaceSelectVal, setSpaceSelectVal] = useState(SPACES[0][0]);

  // Form state
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [phoneVal, setPhoneVal] = useState('');

  // 1. Hero Canvas Brush & Limewash physics
  useEffect(() => {
    const cv = canvasRef.current;
    const hero = heroRef.current;
    const ring = ringRef.current;
    if (!cv || !hero || !ring) return;

    const cx = cv.getContext('2d');
    let W = 0, H = 0;
    let lx = null, ly = null;
    let auto = false;
    let userPainted = false;
    let hasStartedInitialSweep = false;
    let pts = [], pi = 0, px = 0, py = 0;
    const RM = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

    function sz() {
      const r = hero.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(r.width));
      const targetH = Math.max(1, Math.round(r.height));
      if (cv.width !== targetW || cv.height !== targetH) {
        const prevW = cv.width;
        const prevH = cv.height;
        if (prevW > 1 && prevH > 1) {
          const temp = document.createElement('canvas');
          temp.width = prevW;
          temp.height = prevH;
          const tempCtx = temp.getContext('2d');
          tempCtx.drawImage(cv, 0, 0);

          W = cv.width = targetW;
          H = cv.height = targetH;
          cx.drawImage(temp, 0, 0, targetW, targetH);
        } else {
          W = cv.width = targetW;
          H = cv.height = targetH;
        }
        // Only start initial sweep once hero has full CSS height; never restart if already started
        if (!hasStartedInitialSweep && !userPainted && targetH > 200) {
          hasStartedInitialSweep = true;
          cx.clearRect(0, 0, W, H);
          sweep();
        }
      }
    }

    function blob(x, y) {
      const toneList = Array.isArray(tonesRef.current) && tonesRef.current.length > 0 ? tonesRef.current : TONES;
      const safeTone = toneList[activeToneIdxRef.current] || toneList[0] || TONES[0];
      const toneRGB = hexToRgb(safeTone[0]);
      const ringRadius = ring.offsetWidth ? ring.offsetWidth / 2 : 75;
      const n = 5;
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * (ringRadius * 0.12);
        const r = ringRadius * (0.84 + Math.random() * 0.16); // fills exact 100% of circle up to ringRadius
        const ox = Math.cos(ang) * dist;
        const oy = Math.sin(ang) * dist;
        const v = (Math.random() - 0.5) * 16;
        const g = cx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        const c = `rgba(${clampByte(toneRGB[0] + v)},${clampByte(toneRGB[1] + v * 0.95)},${clampByte(toneRGB[2] + v * 0.9)},`;
        // Paint strictly within 100% of the visible brush circle
        g.addColorStop(0, c + (0.26 + Math.random() * 0.06) + ')');
        g.addColorStop(0.68, c + (0.16 + Math.random() * 0.04) + ')');
        g.addColorStop(0.92, c + (0.05 + Math.random() * 0.02) + ')');
        g.addColorStop(1, c + '0)');
        cx.fillStyle = g;
        cx.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
    }

    function stroke(x, y) {
      if (lx === null) {
        lx = x;
        ly = y;
      }
      const d = Math.hypot(x - lx, y - ly);
      const step = W < 700 ? 14 : 16;
      const n = Math.max(1, Math.ceil(d / step));
      for (let i = 1; i <= n; i++) {
        blob(lx + (x - lx) * (i / n), ly + (y - ly) * (i / n));
      }
      lx = x;
      ly = y;
    }

    function sweep() {
      cancelAnimationFrame(animRef.current);
      if (W < 10 || H < 10) return;
      if (RM) {
        const stepY = W < 700 ? 36 : 46;
        const stepX = W < 700 ? 48 : 60;
        for (let yy = -40; yy < H + 80; yy += stepY) {
          for (let xx = -40; xx < W + 80; xx += stepX) {
            const ox = (Math.random() - 0.5) * 24;
            const oy = (Math.random() - 0.5) * 24;
            blob(xx + ox, yy + oy);
          }
        }
        return;
      }
      auto = true;
      lx = null;
      pts = [];

      const ringRadius = ring.offsetWidth ? ring.offsetWidth / 2 : 75;
      const rowStep = Math.max(36, Math.round(ringRadius * 0.72));
      const rows = Math.ceil((H + 100) / rowStep) + 1;
      const colStep = Math.max(60, Math.round(ringRadius * 1.1));
      const cols = Math.ceil((W + 160) / colStep) + 1;

      let d = true;
      for (let r = 0; r < rows; r++) {
        const baseY = -20 + r * rowStep;
        for (let c = 0; c < cols; c++) {
          const x = d ? (-40 + c * colStep) : (W + 40 - c * colStep);
          const normX = (x + 40) / ((W || 1000) + 80);
          const wave = Math.sin(normX * Math.PI * 2) * 10;
          const jitterY = (Math.random() - 0.5) * 4;
          const y = baseY + wave + jitterY;
          pts.push([Math.round(x), Math.round(y)]);
        }
        d = !d;
      }

      pi = 0;
      px = pts[0][0];
      py = pts[0][1];

      function f() {
        if (!auto) return;
        const sp = Math.max(34, Math.min(56, (W || 1000) / 24));
        const t = pts[pi];
        const dx = t[0] - px;
        const dy = t[1] - py;
        const dist = Math.hypot(dx, dy);
        if (dist <= sp) {
          px = t[0];
          py = t[1];
          pi++;
        } else {
          px += (dx / dist) * sp;
          py += (dy / dist) * sp;
        }
        ring.style.opacity = '1';
        ring.style.transform = `translate3d(${px}px,${py}px,0)`;
        stroke(px, py);
        if (pi >= pts.length) {
          auto = false;
          lx = null;
          ring.style.opacity = '0';
          return;
        }
        animRef.current = requestAnimationFrame(f);
      }
      f();
    }

    hero._sweep = sweep;
    hero._clear = () => {
      userPainted = false;
      cx.clearRect(0, 0, W, H);
    };

    function paintAt(clientX, clientY) {
      userPainted = true;
      auto = false;
      cancelAnimationFrame(animRef.current);
      const r = hero.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      ring.style.opacity = '1';
      ring.style.transform = `translate3d(${x}px,${y}px,0)`;
      stroke(x, y);
    }

    function onPointerDown(e) {
      if (e.target.closest('.hbar')) return;
      lx = null;
      paintAt(e.clientX, e.clientY);
    }

    function onPointerMove(e) {
      if (e.target.closest('.hbar')) return;
      if (e.pointerType === 'touch' && e.buttons === 0) return;
      paintAt(e.clientX, e.clientY);
    }

    function onPointerLeave() {
      lx = null;
      ring.style.opacity = '0';
    }

    sz();
    window.addEventListener('resize', sz);
    hero.addEventListener('pointerdown', onPointerDown);
    hero.addEventListener('pointermove', onPointerMove);
    hero.addEventListener('pointerleave', onPointerLeave);

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => sz());
      ro.observe(hero);
    }

    const timer = setTimeout(() => {
      sz();
      if (!hasStartedInitialSweep && !userPainted && W > 10 && H > 10) {
        hasStartedInitialSweep = true;
        sweep();
      }
    }, 350);

    return () => {
      cancelAnimationFrame(animRef.current);
      clearTimeout(timer);
      window.removeEventListener('resize', sz);
      hero.removeEventListener('pointerdown', onPointerDown);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
      if (ro) ro.disconnect();
    };
  }, []);

  const { pageData, company } = usePageSettings('limewashPage', DEFAULT_LIMEWASH_PAGE);
  const activeTones = Array.isArray(pageData.tones) && pageData.tones.length > 0
    ? pageData.tones.map((t) => (Array.isArray(t) ? t : [t.hex || '#8F9C95', t.label || 'Tone']))
    : TONES;
  const activeSpaces = Array.isArray(pageData.spaces) && pageData.spaces.length > 0
    ? pageData.spaces.map((s) => (Array.isArray(s) ? s : [s.title || '', s.desc || '']))
    : SPACES;
  const activeMarquee = Array.isArray(pageData.marqueeWords) && pageData.marqueeWords.length > 0
    ? pageData.marqueeWords
    : DEFAULT_LIMEWASH_PAGE.marqueeWords;
  const activeAccordions = Array.isArray(pageData.editorialAccordions) && pageData.editorialAccordions.length > 0
    ? pageData.editorialAccordions
    : DEFAULT_LIMEWASH_PAGE.editorialAccordions;
  const activeValues = Array.isArray(pageData.valuesStrip) && pageData.valuesStrip.length > 0
    ? pageData.valuesStrip
    : DEFAULT_LIMEWASH_PAGE.valuesStrip;
  const activeProcessSteps = Array.isArray(pageData.processSteps) && pageData.processSteps.length > 0
    ? pageData.processSteps
    : DEFAULT_LIMEWASH_PAGE.processSteps;
  const activeGalleryProjects = (
    Array.isArray(pageData.galleryProjects) && pageData.galleryProjects.length > 0
      ? pageData.galleryProjects
      : LIMEWASH_PROJECTS
  ).map((p, idx) => ({
    ...p,
    url: p.url || (p.id ? `${HOSTINGER_CDN}${p.id}.jpg` : ''),
    keyId: p.id || `lw-${idx}`,
  }));
  const activeGalleryCats = ['All', ...Array.from(new Set(activeGalleryProjects.map((p) => p.cat).filter(Boolean)))];
  const tonesRef = useRef(activeTones);
  tonesRef.current = activeTones;

  const handleToneChange = (idx) => {
    activeToneIdxRef.current = idx;
    setActiveToneIdx(idx);
    const chosen = activeTones[idx] || activeTones[0] || TONES[0];
    document.documentElement.style.setProperty('--wash', chosen[0]);
    if (heroRef.current && heroRef.current._clear && heroRef.current._sweep) {
      heroRef.current._clear();
      heroRef.current._sweep();
    }
  };

  // 2. Filtered items & card-swap deck handlers
  const filteredItems = activeGalleryProjects
    .map((p, origIdx) => ({ ...p, origIdx }))
    .filter((item) => curGalleryCat === 'All' || item.cat === curGalleryCat);

  const deckCount = filteredItems.length;
  const safeDeckIdx = deckCount ? deckIdx % deckCount : 0;
  const curProject = filteredItems[safeDeckIdx] || filteredItems[0] || activeGalleryProjects[0];

  useEffect(() => {
    clearTimeout(swapTimerRef.current);
    setSwapState(null);
    setDragState({ active: false, dx: 0, dy: 0 });
    setDeckIdx(0);
  }, [curGalleryCat]);

  useEffect(() => {
    return () => clearTimeout(swapTimerRef.current);
  }, []);

  const triggerSwap = useCallback((dir = 'next', specificIdx = null) => {
    if (deckCount <= 1 || swapState) return;
    const nextIdx =
      specificIdx !== null
        ? ((specificIdx % deckCount) + deckCount) % deckCount
        : dir === 'next'
          ? (safeDeckIdx + 1) % deckCount
          : (safeDeckIdx - 1 + deckCount) % deckCount;

    if (nextIdx === safeDeckIdx) return;

    setDragState({ active: false, dx: 0, dy: 0 });
    setSwapState({ outIdx: safeDeckIdx, dir });

    clearTimeout(swapTimerRef.current);
    swapTimerRef.current = setTimeout(() => {
      setDeckIdx(nextIdx);
      setSwapState(null);
    }, SWAP_DURATION_MS);
  }, [deckCount, swapState, safeDeckIdx]);

  const handleCardPointerDown = (e) => {
    if (deckCount <= 1 || swapState) return;
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest('button')) return;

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

  const handleCardPointerMove = (e) => {
    if (!dragState.active) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      dragStartRef.current.moved = true;
    }
    setDragState({ active: true, dx, dy });
  };

  const finishCardDrag = (e) => {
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

  const cancelCardDrag = (e) => {
    if (!dragState.active) return;
    if (e.currentTarget.releasePointerCapture && dragStartRef.current.pointerId !== null) {
      try {
        e.currentTarget.releasePointerCapture(dragStartRef.current.pointerId);
      } catch {}
    }
    setDragState({ active: false, dx: 0, dy: 0 });
  };

  // Keyboard navigation for viewer & lightbox
  useEffect(() => {
    function onKeyDown(e) {
      if (lightboxIdx !== null) {
        if (e.key === 'Escape') setLightboxIdx(null);
        if (e.key === 'ArrowLeft') {
          setLightboxIdx((prev) => (prev - 1 + activeGalleryProjects.length) % activeGalleryProjects.length);
        }
        if (e.key === 'ArrowRight') {
          setLightboxIdx((prev) => (prev + 1) % activeGalleryProjects.length);
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, activeGalleryProjects.length]);

  const pickRoom = (idx) => {
    setSelectedRoom(idx);
    const sp = activeSpaces[idx] || SPACES[idx] || ['', ''];
    setSpaceSelectVal(sp[0]);
  };

  return (
    <main className="lw-page">
      {/* Hero */}
      <div className="hero" id="hero" ref={heroRef}>
        <canvas id="wall" ref={canvasRef}></canvas>
        <h1>{pageData.heroTitle}</h1>
        <div id="ring" ref={ringRef}></div>
        <div className="hbar" style={{ zIndex: 10, visibility: 'visible' }}>
          <div>
            <b>{pageData.heroSubtitle}</b>
            <p>{pageData.heroLead}</p>
          </div>
          <div className="tones" id="tn" style={{ display: 'flex', alignItems: 'center', gap: '8px', visibility: 'visible' }}>
            {activeTones.map(([hex, label], i) => (
              <button
                key={i}
                className={`tn ${i === activeToneIdx ? 'on' : ''}`}
                style={{ background: hex }}
                title={label}
                aria-label={label}
                onClick={() => handleToneChange(i)}
              ></button>
            ))}
            <span className="tnn" id="tnn">{(activeTones[activeToneIdx] || activeTones[0])[1]}</span>
          </div>
          <div className="cta">
            <a className="btn p" href="#contact">
              Free quote{' '}
              <svg className="i">
                <use href="#ar" />
              </svg>
            </a>
            <a className="btn o" href="#story">The story</a>
          </div>
        </div>
      </div>

      {/* Marquee */}
      <div className="mq">
        <div className="tr" id="tr">
          {Array(4).fill(activeMarquee).flat().map((w, i) => (
            <span key={i}>{w}</span>
          ))}
        </div>
      </div>

      {/* Editorial Section */}
      <section className="lw-editorial" id="story" aria-labelledby="lw-editorial-title">
        <div className="w">
          <div className="lw-ed-top">
            <span className="lw-eyebrow"><span></span> {pageData.editorialEyebrow}</span>
            <span className="lw-ed-topright">{pageData.editorialTag}</span>
          </div>
          <div className="lw-ed-layout">
            <div className="lw-ed-intro">
              <h2 id="lw-editorial-title">{pageData.editorialTitleLine1}<br /><em>{pageData.editorialTitleEm}</em></h2>
              <p>
                {pageData.editorialLead}
              </p>
              <a className="lw-text-link" href="#transformations">
                See the finished work <span aria-hidden="true">↗</span>
              </a>
              <div className="lw-ed-signature">
                <span className="lw-ed-line" aria-hidden="true"></span>
                <span>
                  {String(pageData.editorialSignature || '').split('\n').map((line, li, arr) => (
                    <span key={li}>{line}{li < arr.length - 1 && <br />}</span>
                  ))}
                </span>
              </div>
            </div>
            <div className="lw-ed-accordions" aria-label="Our approach to limewash">
              <span className="lw-ed-accordions-head">WHAT MAKES THE DIFFERENCE</span>
              {activeAccordions.map((item, idx) => (
                <details className="lw-ed-item" key={idx} open={idx === 0}>
                  <summary>
                    <span className="lw-ed-itemname">{item.title}</span>
                    <span className="lw-ed-toggle" aria-hidden="true"></span>
                  </summary>
                  <p>{item.desc}</p>
                </details>
              ))}
              <div className="lw-ed-aside">
                <span className="lw-ed-aside-symbol" aria-hidden="true">✳</span>
                <p>{pageData.editorialAsideText}</p>
                <span className="lw-ed-aside-bottom">THE BEAUTY OF LIMEWASH</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="lw-values-strip" aria-label="Our limewash approach">
        <div className="w">
          {activeValues.map((val, vi) => (
            <span key={vi} style={{ display: 'contents' }}>
              <span>{val}</span>
              {vi < activeValues.length - 1 && <i aria-hidden="true"></i>}
            </span>
          ))}
        </div>
      </section>

      {/* Transformations Gallery */}
      <section className="band" id="transformations">
        <style>{`
          #transformations .lw-trans-head {
            text-align: center;
            max-width: 680px;
            margin: 0 auto 28px;
          }
          #transformations .lw-trans-head h2 {
            margin: 0 0 10px;
            font-size: clamp(1.75rem, 3vw, 2.35rem);
            font-weight: 700;
            color: var(--ink, #12251F);
          }
          #transformations .lw-trans-head .lead {
            margin: 0 auto;
            color: var(--mut, #6B7280);
          }
          #transformations .chips {
            justify-content: center;
            margin-bottom: 36px;
          }
          #transformations .lw-showcase-list {
            display: grid;
            gap: 48px;
          }
          #transformations .lw-showcase-item {
            text-align: center;
          }
          #transformations .lw-showcase-title {
            margin: 0 0 10px;
            font-size: clamp(1.3rem, 2.2vw, 1.75rem);
            font-weight: 700;
            color: var(--ink, #12251F);
          }
          #transformations .lw-showcase-underline {
            display: inline-block;
            width: 64px;
            height: 3px;
            border-radius: 999px;
            background: linear-gradient(90deg, #e05a36, #f08a4b);
            margin-bottom: 22px;
          }
          #transformations .lw-showcase-card {
            position: relative;
            max-width: 1000px;
            margin: 0 auto;
            border-radius: 14px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
            cursor: pointer;
            background: #f3f4f6;
          }
          #transformations .lw-showcase-card img {
            width: 100%;
            height: auto;
            display: block;
            transition: transform 0.35s ease;
          }
          #transformations .lw-showcase-card:hover img {
            transform: scale(1.02);
          }
          #transformations .lw-showcase-zoom {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(20, 21, 24, 0.72);
            color: #ffffff;
            border: 1px solid rgba(255, 255, 255, 0.24);
            padding: 10px 20px;
            border-radius: 999px;
            font-size: 0.92rem;
            font-weight: 500;
            backdrop-filter: blur(6px);
            opacity: 0;
            transition: opacity 0.25s ease;
            cursor: pointer;
            white-space: nowrap;
          }
          #transformations .lw-showcase-card:hover .lw-showcase-zoom,
          #transformations .lw-showcase-card:focus-visible .lw-showcase-zoom {
            opacity: 1;
          }
        `}</style>
        <div className="w">
          <div className="lw-trans-head rvl in">
            <h2>{pageData.galleryTitle}</h2>
            <p className="lead">{pageData.galleryLead}</p>
          </div>

          <div className="chips rvl in" id="chips">
            {activeGalleryCats.map((cat) => {
              const count = activeGalleryProjects.filter((p) => cat === 'All' || p.cat === cat).length;
              return (
                <button
                  key={cat}
                  className={cat === curGalleryCat ? 'on' : ''}
                  onClick={() => setCurGalleryCat(cat)}
                >
                  {cat}
                  <small>{count}</small>
                </button>
              );
            })}
          </div>

          <div className="lw-showcase-list">
            {filteredItems.map((proj, i) => {
              const imgUrl = proj.url || `${HOSTINGER_CDN}${proj.id}.jpg`;
              return (
                <article key={`${proj.keyId || proj.id || i}-${i}`} className="lw-showcase-item">
                  <h3 className="lw-showcase-title">{proj.title}</h3>
                  <span className="lw-showcase-underline" aria-hidden="true" />
                  <figure
                    className="lw-showcase-card"
                    tabIndex={0}
                    role="button"
                    aria-label={`View full size ${proj.title}`}
                    onClick={() => setLightboxIdx(proj.origIdx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setLightboxIdx(proj.origIdx);
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={`${proj.title} before and after limewash painting`}
                      loading={i <= 1 ? 'eager' : 'lazy'}
                    />
                    <span className="lw-showcase-zoom">⤢ View Full Size</span>
                  </figure>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Room Directory */}
      <section className="lw-spaces-new" id="spaces" aria-labelledby="lw-spaces-title">
        <style>{`
          #spaces .lw-services-head {
            text-align: center;
            max-width: 680px;
            margin: 0 auto 28px;
          }
          #spaces .lw-services-head h2 {
            margin: 0 0 12px;
            font-size: clamp(1.65rem, 2.8vw, 2.25rem);
            font-weight: 800;
            letter-spacing: -0.02em;
            text-transform: uppercase;
            color: var(--ink, #12251F);
          }
          #spaces .lw-services-head p {
            margin: 0 auto;
            color: var(--mut, #6B7280);
            font-size: 0.96rem;
            line-height: 1.6;
          }
          #spaces .lw-services-sub {
            text-align: center;
            font-weight: 700;
            font-size: 1rem;
            color: var(--ink, #12251F);
            margin: 0 0 28px;
          }
          #spaces .lw-services-grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 20px;
          }
          #spaces .lw-service-card {
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 14px;
            padding: 26px 24px;
            text-align: left;
            cursor: pointer;
            transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
          }
          #spaces .lw-service-card:hover {
            border-color: #e05a36;
            box-shadow: 0 10px 28px rgba(18, 37, 31, 0.08);
            transform: translateY(-2px);
          }
          #spaces .lw-service-icon {
            width: 44px;
            height: 44px;
            border-radius: 10px;
            background: rgba(224, 90, 54, 0.1);
            color: #e05a36;
            display: grid;
            place-items: center;
            margin-bottom: 18px;
            transition: background 0.2s ease, color 0.2s ease;
          }
          #spaces .lw-service-card:hover .lw-service-icon {
            background: linear-gradient(135deg, #e05a36, #f08a4b);
            color: #ffffff;
          }
          #spaces .lw-service-icon svg {
            width: 22px;
            height: 22px;
            fill: none;
            stroke: currentColor;
            stroke-width: 1.8;
            stroke-linecap: round;
            stroke-linejoin: round;
          }
          #spaces .lw-service-card h3 {
            margin: 0 0 8px;
            font-size: 1.05rem;
            font-weight: 700;
            color: var(--ink, #12251F);
          }
          #spaces .lw-service-card p {
            margin: 0;
            font-size: 0.88rem;
            line-height: 1.55;
            color: var(--mut, #6B7280);
          }
          #spaces .lw-spaces-smallprint {
            text-align: center;
            margin: 32px auto 0;
            max-width: 720px;
            color: var(--mut, #6B7280);
            font-size: 0.92rem;
          }
          @media (max-width: 960px) {
            #spaces .lw-services-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
          }
          @media (max-width: 600px) {
            #spaces .lw-services-grid {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
        <div className="w">
          <div className="lw-services-head">
            <h2 id="lw-spaces-title">{pageData.spacesEyebrow || 'OUR LIMEWASH PAINTING SERVICES'}</h2>
            <p>
              At AR Matt &amp; Gloss Decorators, we provide professional limewash painting services for residential and commercial interiors.
            </p>
          </div>

          <div className="lw-services-sub">We can transform:</div>

          <div className="lw-services-grid">
            {(activeSpaces.length ? activeSpaces : SPACES).map(([title, desc], idx) => {
              const icons = [
                <path key="0" d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
                <path key="1" d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M2 13a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4H2zM5 17v2m14-2v2" />,
                <path key="2" d="M3 7v11M3 14h18v4M21 14v-3a2 2 0 0 0-2-2h-7v5M7 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />,
                <path key="3" d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />,
                <path key="4" d="M6 10h12v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9zM4 10h16M9 6h6m-3-3v3" />,
                <path key="5" d="M5 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17M3 21h18M11 12h.01M15 7l4 2v10l-4 2" />,
                <path key="6" d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3zM6 12V6a2 2 0 0 1 4 0v1M7 19v2m10-2v2" />,
                <path key="7" d="M12 3l9 4.5-9 4.5-9-4.5L12 3zM3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5" />,
                <path key="8" d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M14 9h4a2 2 0 0 1 2 2v10M2 21h20M8 7h2m-2 4h2m-2 4h2m6-2h2m-2 4h2" />,
              ];
              return (
                <button
                  key={`${title}-${idx}`}
                  type="button"
                  className="lw-service-card"
                  aria-pressed={selectedRoom === idx}
                  onClick={() => {
                    pickRoom(idx);
                    setSpaceSelectVal(title);
                  }}
                >
                  <div className="lw-service-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">{icons[idx % icons.length]}</svg>
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </button>
              );
            })}
          </div>

          <p className="lw-spaces-smallprint">
            {pageData.spacesSmallprint || 'Every project is approached individually to achieve a finish that complements the character and lighting of the space.'}
          </p>
        </div>
      </section>

      {/* Our process */}
      <section className="lw-process">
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

      {/* Free quote form */}
      <section className="cs" id="contact">
        <div className="w">
          <div className="qt">
            <div className="rvl">
              <div className="eb">{pageData.quoteEyebrow}</div>
              <h2>{pageData.quoteTitlePrefix} <span style={{ color: '#8F9C95' }}>{pageData.quoteTitleHighlight}</span> {pageData.quoteTitleSuffix}</h2>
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
                    service: `Limewash Specialist (${spaceSelectVal})`,
                    budget: bd,
                    source: 'Limewash Specialist Page',
                  }),
                }).catch((err) => console.error('Error submitting query:', err));

                setFormSubmitted(true);
              }}
            >
              {!formSubmitted ? (
                <div id="fb" style={{ display: 'grid', gap: '16px' }}>
                  <div>
                    <label htmlFor="s">Space to limewash</label>
                    <select
                      id="s"
                      value={spaceSelectVal}
                      onChange={(e) => setSpaceSelectVal(e.target.value)}
                      suppressHydrationWarning
                    >
                      {activeSpaces.map((sp, i) => (
                        <option key={i}>{sp[0]}</option>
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
          className="pv2"
          aria-label="Previous"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIdx((lightboxIdx - 1 + activeGalleryProjects.length) % activeGalleryProjects.length);
          }}
        >‹</button>
        {lightboxIdx !== null && activeGalleryProjects[lightboxIdx] && (
          <>
            <img src={activeGalleryProjects[lightboxIdx].url} alt="" />
            <div className="cap">
              {activeGalleryProjects[lightboxIdx].title} · limewash before and after
              <small>{lightboxIdx + 1} / {activeGalleryProjects.length}</small>
            </div>
          </>
        )}
        <button
          className="nx"
          aria-label="Next"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIdx((lightboxIdx + 1) % activeGalleryProjects.length);
          }}
        >›</button>
      </div>
    </main>
  );
}

export default LimewashSpecialist;
