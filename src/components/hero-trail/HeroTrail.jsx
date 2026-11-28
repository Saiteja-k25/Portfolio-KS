import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { portfolioContent } from '../../data/content';
import { trailSequence } from './trailImages';
import { letterGlyphs } from './letterGlyphs';
import { wordmark } from './wordmark';
import { HeroFluid } from './HeroFluid';
import './HeroTrail.css';

// Both words share one scale, sized so the wider one (KURAPATI) fits the screen
const WIDEST = Math.max(...wordmark.map((word) => word.w));

const MOUSE_GAP = 200; // px the mouse travels between cards
const TOUCH_GAP = 90; // fingers move less, so cards come sooner
const MIN_INTERVAL = 120; // ms between cards

export const HeroTrail = ({ play }) => {
  const heroRef = useRef(null);
  const trailRef = useRef(null);
  const introRef = useRef(null);
  const { firstName, lastName, title, status } = portfolioContent.personal;

  // Build the text entrance paused, so the text stays hidden under the loader
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        tl.from('.ht-title, .ht-tagline, .ht-bottom', { opacity: 0, duration: 0.8 }, 0.4);
      } else {
        // Each logo letter rises into place with a slight tilt (y in the glyphs' own units: 100 = capital height)
        tl.fromTo(
          '.ht-glyph',
          { y: 70, rotation: 8, opacity: 0, transformOrigin: '0% 100%' },
          { y: 0, rotation: 0, opacity: 1, duration: 1.3, stagger: 0.04, ease: 'expo.out' },
          0.6
        )
          .from('.ht-tagline', { y: 30, opacity: 0, duration: 1.2, ease: 'power3.out' }, 1.1)
          .from('.ht-bottom > *', { y: 40, opacity: 0, duration: 1.4, ease: 'expo.out' }, 1.0);
      }
      introRef.current = tl;
    }, heroRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (play) introRef.current?.play();
  }, [play]);

  // Cursor / finger image trail
  useEffect(() => {
    if (!play || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hero = heroRef.current;
    const layer = trailRef.current;
    let last = null;
    let lastTime = 0;
    let index = 0;

    const spawn = (x, y, dx, dy) => {
      const item = trailSequence[index++ % trailSequence.length];
      const card = document.createElement('div');
      card.className = item.letter ? 'ht-card ht-card--letter' : 'ht-card';
      // `img` is the inner layer that tilts and settles, photo or letter alike
      let img;
      if (item.letter) {
        // The letter as drawn in the navbar wordmark (traced path, not a font)
        const g = letterGlyphs[item.letter];
        img = document.createElement('span');
        img.innerHTML = `<svg viewBox="0 0 ${g.w} 100" overflow="visible"><path d="${g.d}" fill-rule="evenodd"/></svg>`;
      } else {
        img = document.createElement('img');
        img.src = item.photo;
        img.alt = '';
        img.decoding = 'async';
        img.draggable = false;
      }
      card.appendChild(img);
      layer.appendChild(card);

      const depth = gsap.utils.random(0.85, 1.15);
      const bank = (v) => gsap.utils.clamp(-25, 25, v * 0.3);
      const startRot = gsap.utils.random(-5, 5);
      const endRot = startRot + gsap.utils.random(-10, 10);

      gsap.set(card, {
        x: x - card.offsetWidth / 2,
        y: y - card.offsetHeight / 2,
        scale: 0.1,
        rotation: startRot,
        zIndex: Math.round(depth * 100),
        transformOrigin: 'center bottom',
        transformPerspective: 1200,
      });
      gsap.set(img, { yPercent: 120, scale: 1.4, rotationX: bank(dy), rotationY: bank(-dx) });

      gsap.timeline({ onComplete: () => card.remove() })
        // pop
        .to(card, { scale: depth, duration: 1, ease: 'elastic.out(1, 0.65)' }, 0)
        .to(img, { yPercent: 0, scale: 1, rotationX: 0, rotationY: 0, duration: 0.9, ease: 'back.out(1.2)' }, 0)
        // drift the way the pointer was moving
        .to(card, { x: `+=${dx * 0.3 * depth}`, y: `+=${dy * 0.3 * depth}`, rotation: endRot, duration: 1.8, ease: 'power2.out' }, 0.1)
        // sink away
        .to(card, { yPercent: 100, scale: 0, rotation: endRot + gsap.utils.random(-15, 15), duration: 0.85, ease: 'power2.inOut' }, '-=0.8')
        .to(img, { scale: 1.05, duration: 0.85, ease: 'power2.inOut' }, '<');
    };

    const move = (clientX, clientY, gap) => {
      const r = hero.getBoundingClientRect();
      // The hero is pinned, so once the sections have scrolled over it, stop dealing cards
      if (window.scrollY >= r.height || clientY < r.top || clientY > r.bottom) return;
      const x = clientX - r.left;
      const y = clientY - r.top;
      if (!last) {
        last = { x, y };
        return;
      }
      const dx = x - last.x;
      const dy = y - last.y;
      const now = performance.now();
      if (Math.hypot(dx, dy) < gap || now - lastTime < MIN_INTERVAL) return;
      spawn(x, y, dx, dy);
      last = { x, y };
      lastTime = now;
    };

    const onPointer = (e) => {
      if (e.pointerType !== 'touch') move(e.clientX, e.clientY, MOUSE_GAP);
    };
    const onTouchStart = () => {
      last = null; // a new drag shouldn't connect to where the last one ended
    };
    const onTouch = (e) => move(e.touches[0].clientX, e.touches[0].clientY, TOUCH_GAP);

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouch);
      gsap.killTweensOf(layer.querySelectorAll('.ht-card, .ht-card > *'));
      layer.replaceChildren();
    };
  }, [play]);

  return (
    <section ref={heroRef} className="ht-hero">
      <HeroFluid />

      <div className="ht-center" style={{ '--ht-widest': WIDEST }}>
        {/* The name drawn in the navbar wordmark's own letters (traced, not a font) */}
        <h1 className="ht-title" aria-label={`${firstName} ${lastName}`}>
          {wordmark.map((word, i) => (
            <svg key={i} className="ht-word" viewBox={`0 0 ${word.w} 100`} overflow="visible" aria-hidden="true">
              {word.letters.map((d, j) => (
                <path key={j} className="ht-glyph" d={d} fillRule="evenodd" />
              ))}
            </svg>
          ))}
        </h1>
        <p className="ht-tagline">{title}</p>
      </div>

      <div ref={trailRef} className="ht-trail" aria-hidden="true" />

      <div className="ht-bottom">
        <span>{status}</span>
        <span>(Scroll ↓)</span>
      </div>
    </section>
  );
};

export default HeroTrail;
