import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import Products from './components/Products.jsx';
import Infrastructure from './components/Infrastructure.jsx';
import InfrastructureHomeSection from './components/InfrastructureHomeSection.jsx';
import Certifications from './components/Certifications.jsx';
import Sustainability from './components/Sustainability.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import Intro from './components/Intro.jsx';
import { lockBodyScroll, unlockBodyScroll } from './utils/scrollLock.js';

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_QUERY).matches;
}

function getHashTarget() {
  if (typeof window === 'undefined') return null;
  const id = decodeURIComponent(window.location.hash.replace(/^#/, ''));
  if (!id || id === 'home') return null;
  const element = document.getElementById(id);
  return element && element.closest('main') ? element : null;
}

const infrastructureRoute = /^\/infrastructure\/?$/.test(window.location.pathname);

export default function App() {
  const [intro, setIntro] = useState(() => (infrastructureRoute || prefersReducedMotion() ? null : { mode: 'first', id: 0 }));
  const [curtain, setCurtain] = useState(null);
  const [activeSection, setActiveSection] = useState(infrastructureRoute ? 'infrastructure' : 'home');
  const [headerTheme, setHeaderTheme] = useState('dark');
  const [enquiry, setEnquiry] = useState(null);

  const brandImgRef = useRef(null);
  const curtainTimers = useRef([]);
  const riseTimers = useRef(new Map());
  const transitionRef = useRef(false);
  const mountedSettledRef = useRef(false);
  const enquiryIdRef = useRef(0);

  const introActive = intro !== null;

  const scrollToSectionElement = useCallback((element) => {
    if (!element) return;
    if (element.id === 'home') {
      window.scrollTo(0, 0);
      return;
    }
    const top = Math.round(element.getBoundingClientRect().top + window.scrollY);
    window.scrollTo(0, Math.max(0, top));
  }, []);

  const refreshChrome = useCallback(() => {
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const probe = window.innerHeight * 0.38;
    let nextActive = 'home';

    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probe) nextActive = section.id;
    }
    setActiveSection((previous) => (previous === nextActive ? previous : nextActive));

    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const probeY = 2 * rem + (window.innerWidth <= 760 ? 26 : 29);
    let nextTheme = window.scrollY < window.innerHeight / 2 ? 'dark' : 'light';

    for (const element of document.querySelectorAll('[data-header-theme]')) {
      const rect = element.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        nextTheme = element.dataset.headerTheme || nextTheme;
        break;
      }
    }
    setHeaderTheme((previous) => (previous === nextTheme ? previous : nextTheme));
  }, []);

  const triggerRise = useCallback((scopeId) => {
    if (prefersReducedMotion()) return;
    const root = document.querySelector(`[data-rise-scope="${scopeId}"]`);
    if (!root) return;

    root.classList.remove('is-rising');
    void root.offsetWidth;
    root.classList.add('is-rising');

    const existing = riseTimers.current.get(scopeId);
    if (existing) clearTimeout(existing);
    riseTimers.current.set(
      scopeId,
      setTimeout(() => {
        root.classList.remove('is-rising');
        riseTimers.current.delete(scopeId);
      }, 2800),
    );
  }, []);

  const handleIntroFinish = useCallback(
    (reason) => {
      mountedSettledRef.current = true;
      setIntro(null);

      requestAnimationFrame(() => {
        const target = reason === 'replay' ? null : getHashTarget();
        if (target) {
          scrollToSectionElement(target);
          refreshChrome();
          triggerRise(target.id);
          return;
        }
        triggerRise('home');
        refreshChrome();
      });
    },
    [refreshChrome, scrollToSectionElement, triggerRise],
  );

  const getBrandRect = useCallback(() => brandImgRef.current?.getBoundingClientRect() ?? null, []);

  const startReplay = useCallback(() => {
    if (transitionRef.current) return;

    history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    window.scrollTo(0, 0);

    if (prefersReducedMotion()) {
      refreshChrome();
      return;
    }

    refreshChrome();
    setIntro({ mode: 'replay', id: Date.now() });
  }, [refreshChrome]);

  const handleNavigate = useCallback(
    (id) => {
      if (infrastructureRoute) {
        if (id !== 'infrastructure') window.location.assign(id === 'home' ? '/' : '/#' + id);
        else window.scrollTo(0, 0);
        return;
      }
      if (id === 'infrastructure') {
        window.location.assign('/infrastructure');
        return;
      }
      if (id === 'home') {
        startReplay();
        return;
      }
      if (transitionRef.current) return;

      const target = document.getElementById(id);
      if (!target) return;

      const complete = () => {
        scrollToSectionElement(target);
        history.replaceState(null, '', `#${id}`);
        setActiveSection(id);
        refreshChrome();
        triggerRise(id);
      };

      if (prefersReducedMotion()) {
        complete();
        return;
      }

      transitionRef.current = true;
      lockBodyScroll();
      setCurtain({ key: Date.now() });

      const jumpTimer = setTimeout(complete, 430);
      const endTimer = setTimeout(() => {
        setCurtain(null);
        transitionRef.current = false;
        unlockBodyScroll();
        refreshChrome();
      }, 960);
      curtainTimers.current = [jumpTimer, endTimer];
    },
    [refreshChrome, scrollToSectionElement, startReplay, triggerRise],
  );

  const handleEnquire = useCallback(
    (product) => {
      enquiryIdRef.current += 1;
      setEnquiry({ product, id: enquiryIdRef.current });
      handleNavigate('contact');
    },
    [handleNavigate],
  );

  const handleBespoke = useCallback(() => {
    handleEnquire('Custom Orders & Private Label');
  }, [handleEnquire]);

  useEffect(() => {
    let raf = 0;
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        refreshChrome();
      });
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    refreshChrome();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [refreshChrome]);

  useEffect(() => {
    if (intro || mountedSettledRef.current) return undefined;
    mountedSettledRef.current = true;
    const target = getHashTarget();
    const frame = requestAnimationFrame(() => {
      if (target) {
        scrollToSectionElement(target);
        triggerRise(target.id);
      }
      refreshChrome();
    });
    return () => cancelAnimationFrame(frame);
  }, [intro, refreshChrome, scrollToSectionElement, triggerRise]);

  useEffect(
    () => () => {
      curtainTimers.current.forEach(clearTimeout);
      riseTimers.current.forEach(clearTimeout);
      riseTimers.current.clear();
    },
    [],
  );

  return (
    <>
      <div
        className="site"
        inert={introActive ? true : undefined}
        aria-hidden={introActive ? true : undefined}
      >
        <a className="skip-link" href="#main">
          Skip to content
        </a>

        <Header
          theme={headerTheme}
          activeSection={activeSection}
          introActive={introActive}
          brandRef={brandImgRef}
          onNavigate={handleNavigate}
        />

        <main id="main" tabIndex={-1}>
          {infrastructureRoute ? <Infrastructure /> : <>
          <Hero onNavigate={handleNavigate} />
          <About />
          <Products onEnquire={handleEnquire} onBespoke={handleBespoke} />
          <InfrastructureHomeSection />
          <Certifications />
          <Sustainability />
          <Contact enquiry={enquiry} />
          </>}
        </main>

        <Footer onNavigate={handleNavigate} onEnquire={handleEnquire} />
      </div>

      {intro ? (
        <Intro key={intro.id} mode={intro.mode} getBrandRect={getBrandRect} onFinish={handleIntroFinish} />
      ) : null}

      {curtain ? (
        <div className="page-curtain" key={curtain.key} aria-hidden="true">
          <div className="page-curtain__sheet">
            <span className="page-curtain__selvedge" />
          </div>
        </div>
      ) : null}

      <svg
        xmlns="http://www.w3.org/2000/svg"
        version="1.1"
        aria-hidden="true"
        style={{
          position: 'fixed',
          width: 0,
          height: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <defs>
          <filter id="prem-goo">
            <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="10" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -7"
              result="goo"
            />
            <feBlend in2="goo" in="SourceGraphic" result="mix" />
          </filter>
        </defs>
      </svg>
    </>
  );
}