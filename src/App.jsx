import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import ScrollyCanvas from './components/ScrollyCanvas';
import HomeTrail from './components/hero-trail/HomeTrail';
import AboutPage from './components/pages/AboutPage';
import WorkPage from './components/pages/WorkPage';
import ContactPage from './components/pages/ContactPage';
import PageTransition from './components/PageTransition';
import './index.css';

// Home hero: 'trail' = new cursor image-trail hero (experiment),
// 'classic' = original scroll-sequence hero with all its content.
const HERO = 'trail';

// The live address (also in index.html, public/robots.txt and public/sitemap.xml).
// Change all four together if the site moves to its own domain.
const SITE_URL = 'https://portfolio-ks-beta.vercel.app';

// Dynamic Document Title & Scroll restoration component
const PageSetup = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Reset scroll position on route change
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // Dynamic Snellenberg-style per-route browser tab titles
    switch (pathname) {
      case '/work':
        document.title = 'Work - Kurapati Saiteja';
        break;
      case '/about':
        document.title = 'About - Kurapati Saiteja';
        break;
      case '/contact':
        document.title = 'Contact - Kurapati Saiteja';
        break;
      case '/':
      default:
        document.title = 'Kurapati Saiteja (KST) - Creative Developer & Designer';
        break;
    }

    // Canonical address per page. One fixed tag in index.html would tell Google that
    // every page is a copy of the home page, since this app serves one HTML file for all.
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
  }, [pathname]);

  return null;
};

function App() {
  return (
    <Router>
      <PageSetup />
      <PageTransition />
      <main className="app-main">
        <Routes>
          <Route path="/" element={HERO === 'trail' ? <HomeTrail /> : <ScrollyCanvas />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
