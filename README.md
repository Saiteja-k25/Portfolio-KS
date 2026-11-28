# Kurapati Saiteja (KST) | Portfolio

🌐 **Live**: [https://portfolio-ks-beta.vercel.app/](https://portfolio-ks-beta.vercel.app/)

A motion-led portfolio built with **React + Vite** and **GSAP**. It opens with a colour-shutter intro and a 3D S-logo fly-through, lands on a hero where the cursor deals a trail of photos and logo letters over a WebGL fluid, then moves through light editorial sections that stack over each other as you scroll. Designed and developed as a freelance creative developer and designer portfolio.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 19 + Vite, React Router |
| **Animation** | GSAP (timelines, ScrollTrigger, SplitText) |
| **Smooth scrolling** | Lenis |
| **Fluid layer** | [Canvas UI](https://canvasui.dev/docs/components/liquid) Liquid (WebGL2 fluid simulation) |
| **Logo letters** | SVG paths traced from the wordmark and S mark (OpenCV), so they stay sharp at any size |
| **Styling** | Vanilla CSS (custom properties, Flexbox/Grid, `clamp()`, sticky stacking) |
| **Typography** | Google Fonts (Inter, Space Mono, DM Serif Display) |
| **Email** | FormSubmit (AJAX) |
| **Deployment** | Vercel (auto-deploys from GitHub `main`) |

---

## ⚡ Home Page

- **Intro** — Blue, red and green shutters wipe up, the S logo's slash slices in, the S turns once in 3D and flies out toward the viewer, then the stage lifts to the hero. Scrolling is held until it finishes.
- **Wordmark hero** — The name is set in the logo's own letters (traced SVG paths, not a font), each letter rising in on load.
- **Cursor trail** — Moving the mouse deals cards that alternate between portrait photos and the letters of KURAPATI SAITEJA; each card pops, drifts with the pointer's direction and sinks away. On phones a finger drag does the same.
- **Blue fluid** — The Canvas UI Liquid simulation runs behind the name as a see-through blue trail under the pointer (and under scrolling on phones). It switches off once the sections cover the hero.
- **Stacking sections** — The hero stays pinned and each light section slides up over the last, ending with the footer:
  - **What I do** — the statement's words fill from grey to ink as it scrolls; hovering (or tapping) a highlighted word spills cards in the intro's colours.
  - **Numbers** — the figures sit on tiles in the shutter colours.
  - **Got a project in mind?** — set as the section's large type.
- **Navbar** — The S mark at rest; it flips from white to dark over the light sections. The open menu locks page scrolling (Lenis included), and phones get icon-only social links.

## 🔁 Classic Hero

The previous home page (a scroll-driven WebP frame sequence on Canvas with the Liquid layer warping the footage) is kept intact. Switch back with one line in [`src/App.jsx`](src/App.jsx):

```js
const HERO = 'classic'; // 'trail' = current home page
```

The last deploy of the classic site is also kept on the `classic-hero` branch.

## ✨ Across the Site

- **Curved SVG page transitions** between routes, adapting their colour to the page.
- **5-field contact form** (Name, Email, Organization, Services, Message) via FormSubmit.
- **Per-page tab titles and canonical addresses**, with a custom S-mark favicon.
- **Responsive** from 320px phones to wide desktops; tested in Chrome, Edge and WebKit (Safari's engine).
- **Reduced motion** — with `prefers-reduced-motion`, the intro fades instead of flying and the trail, fluid and word fill stay still.

## 🔎 SEO

- `public/sitemap.xml` and `public/robots.txt`, submitted in Google Search Console.
- Person and WebSite structured data (JSON-LD) in `index.html`, including the alternate name "KST" and profile links.
- Open Graph / Twitter share tags with a 1200×630 `og-image.png`.
- `vercel.json` rewrites every path to the app, so `/work`, `/about` and `/contact` load when opened directly.

---

## 📁 Project Structure

```
├── public/
│   ├── favicon.svg                 # S-logo favicon
│   ├── og-image.png                # Share preview (1200×630)
│   ├── robots.txt, sitemap.xml     # Search engine files
│   ├── logo-kurapati-saiteja.png   # Wordmark (navbar on other pages)
│   ├── logo-s-mark.png             # S mark (navbar, footer)
│   └── sequence/                   # 136 portrait WebP frames (trail photos; classic hero)
├── src/
│   ├── App.jsx                     # Routes, HERO switch, per-page titles and canonical
│   ├── index.css                   # Design tokens
│   ├── components/
│   │   ├── hero-trail/             # Current home page
│   │   │   ├── HomeTrail.jsx       # Page: intro, hero, sections, footer, Lenis
│   │   │   ├── IntroSequence.jsx   # Shutters + S-logo fly-through
│   │   │   ├── HeroTrail.jsx       # Wordmark hero + cursor trail
│   │   │   ├── HeroFluid.jsx       # Blue fluid layer (uses hero-liquid/Liquid)
│   │   │   ├── HomeSections.jsx    # What I do, Numbers, Got a project, stacking
│   │   │   ├── trailImages.js      # Trail photos and letter order
│   │   │   └── wordmark.js, letterGlyphs.js, sMark.js  # Traced logo paths
│   │   ├── hero-liquid/            # Canvas UI Liquid (WebGL fluid)
│   │   ├── ScrollyCanvas.jsx       # Classic home page (frame-sequence hero)
│   │   ├── sections/Overlay.jsx    # Classic hero text phases
│   │   ├── Navbar.jsx, Footer.jsx, Preloader.jsx, PageTransition.jsx
│   │   └── pages/                  # About, Work, Contact
│   └── data/
│       └── content.js              # Portfolio content and links
├── index.html                      # Meta, share tags, structured data
├── vercel.json                     # SPA rewrite
└── vite.config.js
```

---

## 🛠️ Run Locally

```bash
git clone https://github.com/Saiteja-k25/Portfolio-KS.git
npm install
npm run dev      # dev server
npm run build    # production build
```

---

## 📬 Contact

- **Email**: kurapatisaitejas@gmail.com
- **LinkedIn**: [Kurapati Saiteja](https://www.linkedin.com/in/kurapati-sai-teja-06343724b/)
- **Instagram**: [@k.s.t.2003](https://www.instagram.com/k.s.t.2003)

---

<p align="center">
  <b>Designed & Developed by Kurapati Saiteja</b><br/>
  <i>Freelance Creative Developer & Designer</i><br/>
  <code>2026 © Edition</code>
</p>
