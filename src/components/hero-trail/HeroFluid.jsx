import React, { useEffect, useRef } from 'react';
import { createLiquid } from '../hero-liquid/Liquid';

// The classic hero's blue fluid (Canvas UI Liquid, same file, same tuning), behind the
// name in the trail hero. With no picture fed in, Liquid draws its blue trail as a
// see-through layer, so it tints the dark ground under the pointer in every browser.
//
// Desktop: pointer movement stirs it (Liquid listens on window).
// Phones:  a finger drag soon becomes a scroll, so scrolling stirs it too, as before.
export const HeroFluid = () => {
  const outputRef = useRef(null);

  useEffect(() => {
    const output = outputRef.current;
    const isMobile = window.innerWidth < 768;

    // A source with no 2D context rules out Liquid's experimental html-in-canvas
    // capture, which would otherwise wait for content that never comes and draw nothing.
    const noContent = { getContext: () => null };

    const liquid = createLiquid(
      { source: noContent, content: null, output },
      {
        maxDpr: isMobile ? 1 : 2,
        simResolution: isMobile ? 64 : 128,
        dyeResolution: isMobile ? 256 : 512,
        pressureIterations: isMobile ? 2 : 4,
        // The classic hero mixed the blue in at a few percent over its footage; drawn
        // on its own it reads much stronger, so it is softer here and fades sooner.
        intensity: isMobile ? 0.8 : 1.1,
        densityDissipation: 0.95,
        radius: 0.28,
        force: 1.1,
      }
    );
    if (!liquid) return; // no WebGL2 or float targets: the hero simply shows without it

    const onContextLost = (e) => {
      e.preventDefault();
      output.style.display = 'none';
    };
    output.addEventListener('webglcontextlost', onContextLost);

    // Once the light sections cover the pinned hero, switch the layer off so the
    // pointer stops stirring a simulation nobody can see.
    const hero = output.parentElement;
    let covered = false;
    let lastY = window.scrollY;
    let lastTouchX = 0.5;
    let raf = 0;

    const onTouchStart = (e) => {
      if (e.touches[0]) lastTouchX = e.touches[0].clientX / window.innerWidth;
    };

    const onScroll = () => {
      const y = window.scrollY;
      const nowCovered = y >= hero.offsetHeight;
      if (nowCovered !== covered) {
        covered = nowCovered;
        output.style.display = covered ? 'none' : '';
      }
      const dy = y - lastY;
      lastY = y;
      if (!isMobile || covered || Math.abs(dy) < 1) return;
      // a soft wake along the scroll, clamped so a flick does not flood the hero
      const strength = Math.max(-24, Math.min(24, dy)) * 0.9;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => liquid.splat(lastTouchX, 0.45, 0, strength));
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('scroll', onScroll);
      output.removeEventListener('webglcontextlost', onContextLost);
      liquid.destroy();
    };
  }, []);

  return <canvas ref={outputRef} className="ht-fluid" aria-hidden="true" />;
};

export default HeroFluid;
