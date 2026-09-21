import React, { useEffect, useState } from 'react';
import './Preloader.css';

export const Preloader = ({ progress, isLoaded }) => {
  const [displayProgress, setDisplayProgress] = useState(0);

  // Smooth steady counter interpolation from 0% to 100%
  useEffect(() => {
    const target = Math.min(100, Math.floor((progress || 0) * 100));
    const timer = setInterval(() => {
      setDisplayProgress((prev) => (prev < target ? prev + 1 : prev));
    }, 28); // Deliberate smooth pacing

    return () => clearInterval(timer);
  }, [progress]);

  // Counter hits 100% -> site is revealed immediately, no click, no curtain
  if (displayProgress >= 100 && (isLoaded || progress >= 0.99)) return null;

  return (
    <div className="preloader-overlay">
      <div className="preloader-hero-stage">
        {/* Large Standalone S-Logo Centerpiece */}
        <div className="preloader-s-hero-wrapper">
          <img
            src="/logo-s-mark.png"
            alt="S Logo"
            className="preloader-s-hero-logo"
          />
        </div>

        {/* Below Logo: Loading Progress */}
        <div className="preloader-bottom-controls">
          <div className="preloader-progress-group">
            <span className="materializing-label label">Materializing the experience...</span>
            <span className="preloader-counter-text">{displayProgress}%</span>
            <div className="preloader-bar-track">
              <div
                className="preloader-bar-fill"
                style={{ width: `${displayProgress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Preloader;
