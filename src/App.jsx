import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import Products from './components/Products.jsx';
import ProductsEditorial from './components/ProductsEditorial.jsx';
import Infrastructure from './components/Infrastructure.jsx';
import Certifications from './components/Certifications.jsx';
import Sustainability from './components/Sustainability.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import Intro from './components/Intro.jsx';
import LogoTransition from './components/LogoTransition.jsx';
import { CollectionPage, ClientelePage, CareersPage, CsrPage, NotFound } from './components/EditorialPages.jsx';
import { currentRoute, routePath, ROUTES } from './data/routes.js';
import { useScrollReveal } from './hooks/useScrollReveal.js';
import { themeForSurface } from './utils/logoTheme.js';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function initialRoute() {
  const route = currentRoute();
  const hash = window.location.hash.slice(1);
  if (route.path === '/' && hash && ROUTES[hash] && hash !== 'home') {
    window.history.replaceState(null, '', ROUTES[hash]);
    return currentRoute();
  }
  return route;
}

export default function App() {
  const [route, setRoute] = useState(initialRoute);
  const [showIntro, setShowIntro] = useState(() => {
    try { return currentRoute().id === 'home' && !reduced() && sessionStorage.getItem('prem-intro-seen') !== '1'; }
    catch { return false; }
  });
  const [imagesReady, setImagesReady] = useState(!showIntro);
  const [theme, setTheme] = useState('light');
  const [reveal, setReveal] = useState(null);
  const [enquiry, setEnquiry] = useState(null);
  const timers = useRef([]);
  const cycle = useRef(0);
  const enquiryId = useRef(0);

  useScrollReveal(route.path);

  useEffect(() => {
    let frame = 0;
    let mounted = true;
    const refresh = () => {
      if (!mounted) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    refresh();
    document.fonts?.ready.then(refresh);
    return () => { mounted = false; cancelAnimationFrame(frame); };
  }, [route.path]);

  const clearReveal = useCallback(() => {
    cycle.current += 1;
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    setReveal(null);
  }, []);

  const commit = useCallback((destination) => {
    const path = routePath(destination);
    if (window.location.pathname !== path || window.location.hash) window.history.pushState(null, '', path);
    setRoute(currentRoute());
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const navigate = useCallback((destination) => {
    clearReveal();
    if (reduced() || showIntro || routePath(destination) === window.location.pathname) {
      commit(destination);
      return;
    }
    const id = cycle.current;
    setReveal('cover');
    const later = (ms, fn) => timers.current.push(window.setTimeout(() => { if (cycle.current === id) fn(); }, ms));
    later(85, () => setReveal('opening'));
    later(225, () => setReveal('dock'));
    later(385, () => { commit(destination); setReveal('exit'); });
    later(610, () => setReveal(null));
    later(1100, () => setReveal(null));
  }, [clearReveal, commit, showIntro]);

  const enquire = useCallback((product) => {
    setEnquiry({ product, id: ++enquiryId.current });
    navigate('contact');
  }, [navigate]);

  const dismissIntro = useCallback(() => {
    try { sessionStorage.setItem('prem-intro-seen', '1'); } catch { /* storage unavailable */ }
    setShowIntro(false);
  }, []);

  useEffect(() => {
    const pop = () => {
      clearReveal();
      setRoute(currentRoute());
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('popstate', pop);
    return () => { window.removeEventListener('popstate', pop); timers.current.forEach(window.clearTimeout); };
  }, [clearReveal]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.innerWidth <= 600 ? 42 : 52;
      let next = 'light';
      for (const element of document.querySelectorAll('[data-header-theme]')) {
        const rect = element.getBoundingClientRect();
        if (rect.top <= y && rect.bottom > y) { next = themeForSurface(element); break; }
      }
      setTheme(next);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); };
  }, [route.path]);

  useEffect(() => {
    const label = route.id === 'home' ? 'Home' : route.id.charAt(0).toUpperCase() + route.id.slice(1);
    document.title = `${label} | Prem Textiles International`;
  }, [route.id]);

  let page;
  switch (route.id) {
    case 'home': page = <><Hero onNavigate={navigate} imagesReady={imagesReady} /><About /><Products onBespoke={() => enquire('Custom Orders & Private Label')} /></>; break;
    case 'about': page = <About />; break;
    case 'products': page = route.category
      ? <CollectionPage category={route.category} onEnquire={enquire} />
      : <ProductsEditorial onBespoke={() => enquire('Custom Orders & Private Label')} />; break;
    case 'infrastructure': page = <Infrastructure />; break;
    case 'clientele': page = <ClientelePage />; break;
    case 'csr': page = <CsrPage />; break;
    case 'careers': page = <CareersPage onEnquire={enquire} />; break;
    case 'contact': page = <Contact enquiry={enquiry} />; break;
    case 'certifications': page = <Certifications />; break;
    case 'sustainability': page = <Sustainability />; break;
    default: page = <NotFound onNavigate={navigate} />;
  }

  return <>
    <div className="site">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header theme={theme} activeSection={route.id} onNavigate={navigate} introComplete={!showIntro} />
      <main id="main" tabIndex={-1} key={route.path}>{page}</main>
      <Footer onNavigate={navigate} onEnquire={enquire} />
    </div>
    {showIntro && <Intro onImagesStart={() => setImagesReady(true)} onEnter={dismissIntro} />}
    <LogoTransition phase={reveal} />
  </>;
}
