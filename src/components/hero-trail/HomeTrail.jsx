import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Navbar } from '../Navbar';
import { Footer } from '../Footer';
import { IntroSequence } from './IntroSequence';
import { HeroTrail } from './HeroTrail';
import { HomeSections } from './HomeSections';
import { trailPhotos } from './trailImages';

// Experimental home page: intro (shutters -> S logo) -> cursor-trail hero ->
// about sections -> footer. The classic home (ScrollyCanvas) is untouched;
// App.jsx picks between them.
export const HomeTrail = () => {
  const [photosReady, setPhotosReady] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [introGone, setIntroGone] = useState(false);
  const lenisRef = useRef(null);

  // Load the trail photos during the intro, so the first cards never pop in blank
  useEffect(() => {
    let loaded = 0;
    trailPhotos.forEach((src) => {
      const img = new Image();
      img.onload = img.onerror = () => {
        if (++loaded === trailPhotos.length) setPhotosReady(true);
      };
      img.src = src;
    });
  }, []);

  // Same smooth scroll settings as the classic home; held still during the intro
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 2,
    });
    lenis.stop();
    lenisRef.current = lenis;
    let frame;
    const raf = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (revealed) lenisRef.current?.start();
  }, [revealed]);

  return (
    <div className="home-trail">
      {!introGone && (
        <IntroSequence ready={photosReady} onReveal={() => setRevealed(true)} onDone={() => setIntroGone(true)} />
      )}
      <Navbar />
      <HeroTrail play={revealed} />
      {/* The footer sits inside the sections' container so it slides up over the last one too */}
      <HomeSections>
        <Footer />
      </HomeSections>
    </div>
  );
};

export default HomeTrail;
