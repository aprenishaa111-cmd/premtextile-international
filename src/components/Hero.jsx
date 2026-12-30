import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import HeroGallery, { galleryImages } from './HeroGallery.jsx';
import ActionButton from './ActionButton.jsx';

gsap.registerPlugin(ScrollTrigger);

function MotionWords({ words }) {
  return words.map((word, index) => <span key={index}>
    {index > 0 && ' '}<span className="hero-motion-mask"><span className="hero-motion-enter">
      <span className="hero-motion-word">{word}</span>
    </span></span>
  </span>);
}

export default function Hero({ onNavigate, imagesReady = true }) {
  const root = useRef(null);
  const go = (event, id) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate(id);
  };

  useLayoutEffect(() => {
    if (!imagesReady) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.fromTo('.hero__since > span', { xPercent: -100 },
          { xPercent: 0, duration: 1.2 }, 0)
          .fromTo('.hero-motion-first .hero-motion-enter', { xPercent: -45, clipPath: 'inset(0 100% 0 0)' },
            { xPercent: 0, clipPath: 'inset(0 0% 0 0)', duration: 1.2, stagger: .04 }, .12)
          .fromTo('.hero-motion-last .hero-motion-enter', { xPercent: 45, clipPath: 'inset(0 0 0 100%)' },
            { xPercent: 0, clipPath: 'inset(0 0 0 0%)', duration: 1.2, stagger: .04 }, .25)
          .fromTo('.hero__description > span > span', { xPercent: -100 },
            { xPercent: 0, duration: 1.2, stagger: .04 }, .4)
          .fromTo('.hero__actions', { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .7 }, .65);
        gsap.to('.hero__mast', { y: -32, ease: 'none', scrollTrigger: {
          trigger: '.hero-gallery', start: 'top 75%', end: 'top 15%', scrub: .8, invalidateOnRefresh: true
        } });
      }, root);
      return () => ctx.revert();
    });
    return () => media.revert();
  }, [imagesReady]);

  return <section ref={root} id="home" className="hero" data-header-theme="light" aria-labelledby="home-title">
    {['/images/site/hero.jpg', ...galleryImages].map(src =>
      <link key={src} rel="preload" as="image" href={src} />)}
    <div className="hero__mast container">
      <p className="hero__since"><span>Welcome to <span className="hero__company">Prem Textiles International</span></span></p>
      <h1 id="home-title" className="hero__title" aria-label="Experience the tradition of excellence in home textile, established in 1977">
        <span className="hero-motion-first" aria-hidden="true"><MotionWords words={['Experience']} />{' '}
          <em className="hero__second"><MotionWords words={['the', 'tradition', 'of', 'excellence']} /></em>
        </span>
        <span className="hero-motion-last" aria-hidden="true"><MotionWords words={['in', 'home', 'textile,', 'established', 'in', '1977']} /></span>
      </h1>
      <p className="hero__description">
        <span><span>Prem Textiles International is part of the Prem Group of Companies,</span></span>{' '}
        <span><span className="hero__description-accent">a reputed name in home furnishings since 1977.</span></span>
      </p>
      <div className="hero__actions">
        <ActionButton href="/products" className="hero__cta" onClick={event => go(event, 'products')}>Products</ActionButton>
        <ActionButton href="/about" className="btn--secondary hero__story" onClick={event => go(event, 'about')}>Our Story</ActionButton>
      </div>
    </div>
    <HeroGallery ready={imagesReady} />
  </section>;
}
