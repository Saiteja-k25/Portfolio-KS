import React, { useEffect, useRef } from 'react';
import { createLiquid } from './Liquid';
import './HeroLiquid.css';

/**
 * Canvas UI's Liquid, layered over the scroll-driven hero.
 *
 * Instead of its experimental html-in-canvas capture (Chrome-only, falls back
 * to a flat tint everywhere else), the hero's own WebP-sequence canvas is fed
 * in as the content texture. The fluid therefore warps the real footage, in
 * every browser.
 *
 * Desktop: pointer movement stirs it (handled inside Liquid).
 * Mobile:  finger drag stirs it, and scrolling injects flow of its own, so the
 *          effect happens while scrolling rather than only on a deliberate drag.
 */
export const HeroLiquid = ({ sourceCanvas }) => {
  const outputRef = useRef(null);

  useEffect(() => {
    const output = outputRef.current;
    if (!output || !sourceCanvas) return;

    const isMobile = window.innerWidth < 768;

    const liquid = createLiquid(
      { source: sourceCanvas, content: sourceCanvas, output, externalSource: true },
      {
        // Phones run this on top of a 136-frame canvas sequence, so the budget
        // is tight. maxDpr is the biggest lever by far: a full-screen effect at
        // DPR 3 costs ~9x the fragments of DPR 1. The grid resolutions matter
        // much less than that, but every bit helps on mid-range Android.
        maxDpr: isMobile ? 1 : 2,
        simResolution: isMobile ? 64 : 128,
        dyeResolution: isMobile ? 128 : 512,
        pressureIterations: isMobile ? 2 : 4,
        distortion: 0.8,
        intensity: 2,
        blend: 5,
        radius: 0.28,
        force: 1.1,
      }
    );

    // createLiquid returns null when WebGL2 / float render targets are missing
    if (!liquid) return;

    // This layer is opaque and sits ON TOP of the hero, so if the GPU context
    // is ever lost the hero would go black. Hide the layer instead and let the
    // untouched hero show through.
    const onContextLost = (e) => {
      e.preventDefault();
      output.style.display = 'none';
    };
    const onContextRestored = () => {
      output.style.display = '';
    };
    output.addEventListener('webglcontextlost', onContextLost);
    output.addEventListener('webglcontextrestored', onContextRestored);

    // ---- mobile: let scrolling stir the fluid ----
    let lastY = window.scrollY;
    let lastTouchX = 0.5;
    let raf = 0;

    const onTouchStart = (e) => {
      if (e.touches[0]) lastTouchX = e.touches[0].clientX / window.innerWidth;
    };

    const onScroll = () => {
      if (!isMobile) return;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (Math.abs(dy) < 1) return;

      // A gentle stir along the scroll direction - not a paint bomb. dy is
      // clamped first (a flick or a jump can report hundreds of px in one
      // frame) and the multiplier kept low, so scrolling leaves a soft wake
      // instead of flooding the frame with dye.
      const strength = Math.max(-24, Math.min(24, dy)) * 2.2;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        // follow the finger's column; bias the splat toward the middle third
        // so the wake reads across the hero rather than at one fixed point
        liquid.splat(lastTouchX, 0.45, 0, strength);
      });
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('scroll', onScroll);
      output.removeEventListener('webglcontextlost', onContextLost);
      output.removeEventListener('webglcontextrestored', onContextRestored);
      liquid.destroy();
    };
  }, [sourceCanvas]);

  return <canvas ref={outputRef} className="hero-liquid" aria-hidden="true" />;
};

export default HeroLiquid;
