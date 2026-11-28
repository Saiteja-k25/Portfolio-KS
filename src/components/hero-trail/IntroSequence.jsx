import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { sMark } from './sMark';
import './IntroSequence.css';

// 1. Blue, red and green shutters wipe up, uncovering a black stage.
// 2. The S logo: slash slices in, the S spins once in 3D, then flies out toward the viewer.
// 3. Once `ready` (trail photos loaded), the black stage lifts and the hero shows.
//    onReveal fires as the lift starts; onDone when the intro is gone.
export const IntroSequence = ({ ready, onReveal, onDone }) => {
  const rootRef = useRef(null);
  const [logoDone, setLogoDone] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.2, onComplete: () => setLogoDone(true) });
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        tl.to('.intro-shutter', { opacity: 0, duration: 0.5 })
          .from('.intro-s', { opacity: 0, duration: 0.6 })
          .to('.intro-s', { opacity: 0, duration: 0.6 }, '+=0.8');
        return;
      }
      tl.to('.intro-shutter', { yPercent: -100, duration: 1.1, stagger: 0.12, ease: 'power3.inOut' })
        // S fades up as the last shutter leaves; the slash shoots in from bottom-left
        .from('.intro-s-body', { opacity: 0, scale: 0.85, transformOrigin: '50% 50%', duration: 0.8, ease: 'power3.out' }, 0.8)
        .from('.intro-s-slash', { scale: 0, transformOrigin: '0% 100%', duration: 0.7, ease: 'expo.out' }, 1.0)
        // one full turn in 3D
        .to('.intro-s', { rotationY: 360, duration: 1.2, ease: 'power2.inOut' }, 1.7)
        // rush toward the viewer through the S's upper bowl, so the screen stays dark as it passes
        .to('.intro-s', { scale: 26, duration: 0.9, ease: 'power3.in', transformOrigin: '51% 36%' }, 2.9)
        .to('.intro-s', { opacity: 0, duration: 0.35, ease: 'power1.in' }, 3.45);
    }, rootRef);
    return () => ctx.revert();
  }, []);

  // Second transition: lift the black stage (waits for the photos if they are slow)
  useEffect(() => {
    if (!logoDone || !ready) return;
    onReveal?.();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tween = gsap.to(rootRef.current.querySelector('.intro-stage'), reduce
      ? { opacity: 0, duration: 0.6, onComplete: onDone }
      : { yPercent: -100, duration: 1, ease: 'power3.inOut', onComplete: onDone });
    return () => tween.kill();
  }, [logoDone, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={rootRef} className="intro" aria-hidden="true">
      <div className="intro-shutter intro-blue" />
      <div className="intro-shutter intro-red" />
      <div className="intro-shutter intro-green" />
      <div className="intro-stage">
        <svg className="intro-s" viewBox={sMark.viewBox}>
          <path className="intro-s-body" d={sMark.s} fillRule="evenodd" />
          <path className="intro-s-slash" d={sMark.slash} />
        </svg>
      </div>
    </div>
  );
};

export default IntroSequence;
