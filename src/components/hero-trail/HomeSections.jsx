import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { portfolioContent } from '../../data/content';
import { letterGlyphs } from './letterGlyphs';
import './HomeSections.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

const SPILL_COLOURS = ['#1b4ef5', '#ff0000', '#49ff00']; // the loader's shutters
const SPILL_LETTERS = 'KURAPATISAITEJA';
const SPILL_MAX = 7; // cards per hover

// A highlighted word: underlined italic; hovering it spills cards (see spill below)
const W = ({ children }) => <span className="hs-word">{children}</span>;

// Light sections under the trail hero, each one a screen that slides up over the last:
// What I do (statement whose words fill in as it scrolls, hover words that spill cards)
// -> Numbers -> Got a project in mind? (set as the big type).
export const HomeSections = ({ children }) => {
  const rootRef = useRef(null);
  const spillRef = useRef(null);
  const { shortTagline } = portfolioContent.personal;
  const { stats } = portfolioContent;

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const layer = spillRef.current;
    const cleanups = [];

    const ctx = gsap.context(() => {
      // word-highlight: each word turns from grey to ink as the statement crosses the screen
      if (!reduce) {
        const para = rootRef.current.querySelector('.hs-para');
        const split = SplitText.create(para, { type: 'words', wordsClass: 'hs-w' });
        gsap.fromTo(split.words, { color: 'rgba(17, 17, 17, 0.16)' }, {
          color: '#111111',
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: para, start: 'top 85%', end: 'bottom 45%', scrub: true },
        });
      }
    }, rootRef);

    // Hover a highlighted word: brand-colour cards with your logo letters pop out at the
    // pointer; move off and they drop away. One tap does a short burst on touch screens.
    if (!reduce) {
      let letter = 0;
      const makeCard = (x, y) => {
        const g = letterGlyphs[SPILL_LETTERS[letter % SPILL_LETTERS.length]];
        const card = document.createElement('div');
        card.className = 'hs-spill-card';
        card.style.background = SPILL_COLOURS[letter % SPILL_COLOURS.length];
        card.innerHTML = `<svg viewBox="0 0 ${g.w} 100" overflow="visible"><path d="${g.d}" fill-rule="evenodd"/></svg>`;
        letter++;
        layer.appendChild(card);
        gsap.set(card, {
          x: x - card.offsetWidth / 2 + gsap.utils.random(-40, 40),
          y: y - card.offsetHeight / 2 + gsap.utils.random(-30, 30),
          rotation: gsap.utils.random(-14, 14),
          scale: 0,
        });
        gsap.to(card, { scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.6)' });
        gsap.to(card, { y: '-=50', duration: 1.6, ease: 'power2.out' });
        return card;
      };
      const drop = (cards) => cards.splice(0).forEach((card, i) => {
        gsap.killTweensOf(card);
        gsap.to(card, {
          y: `+=${window.innerHeight * 0.9}`,
          rotation: `+=${gsap.utils.random(-60, 60)}`,
          scale: gsap.utils.random(0.85, 0.95),
          duration: 1.2,
          delay: i * 0.04,
          ease: 'power2.in',
          onComplete: () => card.remove(),
        });
      });

      rootRef.current.querySelectorAll('.hs-word').forEach((word) => {
        const cards = [];
        let timer = null;
        let pointer = { x: 0, y: 0 };
        const track = (e) => (pointer = { x: e.clientX, y: e.clientY });
        const cascade = () => {
          if (cards.length < SPILL_MAX) cards.push(makeCard(pointer.x, pointer.y));
          timer = setTimeout(cascade, 110);
        };
        const enter = (e) => {
          if (e.pointerType === 'touch') return;
          track(e);
          if (!timer) cascade();
        };
        const leave = () => {
          clearTimeout(timer);
          timer = null;
          drop(cards);
        };
        const tap = (e) => {
          if (e.pointerType !== 'touch') return;
          for (let i = 0; i < 4; i++) cards.push(makeCard(e.clientX, e.clientY));
          setTimeout(() => drop(cards), 900);
        };
        word.addEventListener('pointerenter', enter);
        word.addEventListener('pointermove', track);
        word.addEventListener('pointerleave', leave);
        word.addEventListener('pointerdown', tap);
        cleanups.push(() => {
          clearTimeout(timer);
          word.removeEventListener('pointerenter', enter);
          word.removeEventListener('pointermove', track);
          word.removeEventListener('pointerleave', leave);
          word.removeEventListener('pointerdown', tap);
        });
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
      gsap.killTweensOf(layer.children);
      layer.replaceChildren();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="hs">
      <div ref={spillRef} className="hs-spill" aria-hidden="true" />

      <section className="hs-about">
        <p className="hs-label">(What I do)</p>
        <p className="hs-para">
          I design and build <W>digital experiences</W> where UI, <W>motion</W> and <W>code</W> meet:
          interfaces that move with purpose, ship to <W>real users</W> and feel a little like <W>magic</W>.
        </p>
      </section>

      <section className="hs-numbers">
        <div className="hs-wrap hs-numbers-top">
          <h2 className="hs-tagline">{shortTagline}</h2>
        </div>

        <div className="hs-wrap hs-stats">
          {stats.map((stat) => (
            <div key={stat.label} className="hs-stat">
              <span className="hs-stat-value">
                {stat.value.replace('+', '')}
                <span className="hs-plus">+</span>
              </span>
              <span className="hs-stat-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="hs-cta">
        <p className="hs-wrap hs-label">(Contact)</p>

        <div className="hs-wrap hs-cta-bottom">
          <h2 className="hs-cta-title">
            Got a project <em>in mind?</em>
          </h2>
        </div>
      </section>

      {/* The footer, passed in, rises over the last section like the rest */}
      {children}
    </div>
  );
};

export default HomeSections;
