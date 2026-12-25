import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Fragment } from 'react';
import HeroScene from './HeroScene.jsx';

gsap.registerPlugin(ScrollTrigger);

const TITLE_LINES = [
  ['Experience', { w: 'the', em: true }, { w: 'tradition', em: true }],
  [{ w: 'of', em: true }, { w: 'excellence', em: true }, 'in', 'home', 'textile,'],
  ['established', 'in', '1977'],
];

function HeroHeadline() {
  return <h1 id="home-title" className="hero__title">
    <span className="sr-only">Experience the tradition of excellence in home textile, established in 1977</span>
    <span className="hero__title-visual" aria-hidden="true">{TITLE_LINES.map((line, row) => (
      <span className="hero__line-mask" key={row}><span className="hero__line-content">
        {line.map((token, index) => <Fragment key={index}>{index > 0 ? ' ' : ''}<span className={'hero__word' + (typeof token === 'object' && token.em ? ' headline-em' : '')}>
          {Array.from(typeof token === 'string' ? token : token.w).map((letter, i) =>
            <span className="hero__char-mask" key={i}><span className="hero__char">
              <span className="hero__glyph">{letter}</span><span className="hero__glyph hero__glyph--next">{letter}</span>
            </span></span>)}
        </span></Fragment>)}
      </span></span>
    ))}</span>
  </h1>;
}

export default function Hero({ onNavigate, imagesReady = true }) {
  const sectionRef = useRef(null);
  const factoryRef = useRef(null);
  const wordmarkRef = useRef(null);
  const wordmark = 'TEXTILE';
  const go = (event, id) => { event.preventDefault(); onNavigate(id); };

  useLayoutEffect(() => {
    const title = sectionRef.current?.querySelector('.hero__title-visual');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!title) return undefined;
    const running = new Map();
    const roll = (mask, delay = 0) => {
      if (motion.matches || !mask) return;
      const glyphs = mask.querySelectorAll('.hero__glyph');
      running.get(mask)?.kill();
      gsap.set(glyphs, { clearProps: 'transform,filter,visibility' });
      gsap.set(mask.querySelector('.hero__glyph--next'), { visibility: 'visible' });
      const tween = gsap.timeline({
        delay,
        onComplete: () => {
          gsap.set(glyphs, { clearProps: 'transform,filter,visibility' });
          running.delete(mask);
        }
      });
      tween.to(glyphs, { yPercent: -100, duration: .32, ease: 'power2.inOut' }, 0)
        .to(glyphs, { keyframes: [{ filter: 'blur(1.5px)', duration: .14 }, { filter: 'blur(0px)', duration: .18 }], ease: 'none' }, 0);
      running.set(mask, tween);
    };
    const respond = (event) => {
      if (motion.matches) return;
      const mask = event.target.closest('.hero__char-mask');
      if (!mask || !title.contains(mask)) return;
      if (event.type === 'pointerover') {
        if (event.pointerType !== 'mouse' || mask.contains(event.relatedTarget)) return;
      } else if (event.pointerType === 'mouse') return;
      const line = [...mask.closest('.hero__line-content').querySelectorAll('.hero__char-mask')];
      const index = line.indexOf(mask);
      roll(mask);
      for (const offset of [-1, 1]) roll(line[index + offset], .025);
    };
    title.addEventListener('pointerover', respond);
    title.addEventListener('pointerdown', respond);
    return () => {
      title.removeEventListener('pointerover', respond);
      title.removeEventListener('pointerdown', respond);
      running.forEach((tween, mask) => {
        tween.kill();
        gsap.set(mask.querySelectorAll('.hero__glyph'), { clearProps: 'transform,filter,visibility' });
      });
      running.clear();
    };
  }, []);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const scope = gsap.context(() => {
      const desktop = gsap.matchMedia();
      desktop.add('(min-width: 761px)', () => {
        gsap.to(factoryRef.current, {
          width: '100%',
          yPercent: -5,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom 22%', scrub: 0.8 },
        });
      });
      desktop.add('(max-width: 760px)', () => {
        gsap.to(factoryRef.current, {
          scale: 1.025, yPercent: -3, ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: 0.8 },
        });
      });
      gsap.to(wordmarkRef.current, {
        yPercent: -12,
        ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: 1 },
      });
      return () => desktop.revert();
    }, sectionRef);
    return () => scope.revert();
  }, []);

  useLayoutEffect(() => {
    if (!imagesReady || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let titleTween;
    const context = gsap.context(() => {
      titleTween = gsap.fromTo('.hero__char', { yPercent: 105, filter: 'blur(3px)' },
        { yPercent: 0, filter: 'blur(0px)', duration: .72, stagger: { amount: .55 }, ease: 'power3.out', clearProps: 'transform,filter' });
      gsap.fromTo('.hero__copy', { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: .65, delay: .22, ease: 'power2.out', clearProps: 'transform,opacity' });
    }, sectionRef);
    const finishTitle = window.setTimeout(() => {
      titleTween?.progress(1);
    }, 1800);
    return () => { window.clearTimeout(finishTitle); context.revert(); };
  }, [imagesReady]);

  return (
    <section ref={sectionRef} id="home" className={`hero${imagesReady ? ' hero--images-ready' : ''}`} data-header-theme="light" aria-labelledby="home-title">
      <div className="hero__mast container">
        <HeroHeadline />
        <div className="hero__copy">
          <p className="hero__lede">
            Prem Textiles International is part of the Prem Group of Companies, a reputed name in home furnishings since 1977.
          </p>
          <div className="hero__actions">
            <a href="/products" className="btn btn--pulse hero__cta" onClick={(event) => go(event, 'products')}>Products</a>
            <a href="/about" className="link-underline hero__story" onClick={(event) => go(event, 'about')}>Our Story</a>
          </div>
        </div>
      </div>
      <div className="hero__visual container" aria-label="Prem Textiles factory">
        <span className="hero__wordmark" ref={wordmarkRef} aria-hidden="true">
          {Array.from(wordmark).map((letter, index) => <span className="hero__wordmark-char" key={`${letter}-${index}`}>{letter}</span>)}
        </span>
        <figure className="hero__factory" ref={factoryRef}>
          <HeroScene src="/images/site/hero.jpg" alt="Aerial view of the Prem Textiles factory surrounded by trees" width={1920} height={1080} />
        </figure>
      </div>
    </section>
  );
}
