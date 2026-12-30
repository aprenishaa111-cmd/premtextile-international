import { Fragment, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import products from '../data/products.json';
import HomeProductShowcase from './HomeProductShowcase.jsx';
import ActionButton from './ActionButton.jsx';
import '../styles/products-editorial.css';

gsap.registerPlugin(ScrollTrigger);
const heroImage = '/' + products[0].src;
const detailImage = '/' + products[2].src;

function HeadingLine({ children }) {
  return <span className="pe-line" aria-hidden="true"><span className="pe-line-inner">
    {children.split(' ').map((word, i) => <Fragment key={i}>{i > 0 && ' '}
      <span className="pe-word">{Array.from(word).map((char, j) => <span className="pe-char" key={j}>{char}</span>)}</span>
    </Fragment>)}
  </span></span>;
}

function revealCopy(timeline, container, at) {
  timeline.fromTo(container, { clipPath: 'inset(0 100% 0 0)' }, {
    clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'power3.out'
  }, at);
}

export default function ProductsEditorial({ onBespoke }) {
  const root = useRef(null);
  useLayoutEffect(() => {
    const el = root.current;
    const media = gsap.matchMedia();
    let alive = true;
    const refresh = () => { if (alive) ScrollTrigger.refresh(); };
    const images = [...el.querySelectorAll('img')];
    images.forEach(img => img.addEventListener('load', refresh));
    document.fonts?.ready.then(refresh);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const intro = gsap.timeline();
        [...el.querySelectorAll('.pe-line')].forEach((line, i) => {
          intro.fromTo(line.querySelectorAll('.pe-char'), { x: -24, y: 5, opacity: 0 }, {
            x: 0, y: 0, opacity: 1, duration: 1, stagger: .02, ease: 'power3.out'
          }, i * .15);
        });
        revealCopy(intro, el.querySelector('.pe-intro-copy'), .35);
        intro
          .fromTo('.pe-pair-image', { scale: 1.06 }, { scale: 1, duration: 1.2, ease: 'power2.out' }, .1)
          .fromTo('.pe-pair-frame:first-child', { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'power3.inOut' }, .1)
          .fromTo('.pe-pair-frame:last-child', { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', duration: 1.2, ease: 'power3.inOut' }, .1);
        const detail = el.querySelector('.pe-detail');
        const reveal = gsap.timeline({ scrollTrigger: { trigger: detail, start: 'top 95%', once: true } });
        reveal.fromTo('.pe-detail-copy .pe-char', { x: -24, y: 5, opacity: 0 }, {
            x: 0, y: 0, opacity: 1, duration: 1, stagger: .02, ease: 'power3.out'
          }, .1)
          .fromTo('.pe-detail-rule', { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'power3.out' }, 0);
        revealCopy(reveal, el.querySelector('.pe-detail-copy p'), .35);
        el.querySelectorAll('.pe-bespoke-copy > *').forEach((node, i) => {
          gsap.fromTo(node, { clipPath: i ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, {
            clipPath: 'inset(0 0% 0 0%)', ease: 'none', scrollTrigger: { trigger: node, start: 'top 95%', end: 'top 60%', scrub: .8 }
          });
        });
        gsap.fromTo('.pe-end-rule', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: {
          trigger: '.pe-end-rule', start: 'top 95%', end: 'top 65%', scrub: .8
        } });
        const footer = el.closest('main')?.nextElementSibling;
        if (footer?.matches('footer')) gsap.fromTo(footer, { clipPath: 'inset(10% 0 0 0)' }, {
          clipPath: 'inset(0% 0 0 0)', ease: 'none', scrollTrigger: { trigger: footer, start: 'top 100%', end: 'top 65%', scrub: .8 }
        });
      }, el);
      return () => ctx.revert();
    });
    return () => { alive = false; images.forEach(img => img.removeEventListener('load', refresh)); media.revert(); };
  }, []);

  return <section className="products products-editorial" ref={root} data-header-theme="light">
    <link rel="preload" as="image" href={heroImage} />
    <link rel="preload" as="image" href={detailImage} />
    <section className="pe-introduction">
      <div className="ec-wrap pe-intro-inner">
      <header className="pe-hero-type">
        <h1 id="products-title" aria-label="Crafted for Living. Designed for the World.">
          <HeadingLine>Crafted for Living.</HeadingLine>
          <HeadingLine>Designed for the World.</HeadingLine>
        </h1>
        <p className="pe-intro-copy"><span className="pe-copy-lead">Explore our collection of home textiles,</span> where thoughtful design, fabric expertise and craftsmanship come together.</p>
      </header>
      <div className="pe-image-pair">
        {[heroImage, detailImage].map((src, i) => <figure className="pe-pair-frame" key={src}>
          <img className="pe-pair-image" src={src} alt={products[i ? 2 : 0].alt} loading="eager" decoding="async" />
        </figure>)}
      </div>
      <section className="pe-detail" aria-labelledby="pe-detail-title">
        <div className="pe-detail-rule" aria-hidden="true" />
        <div className="pe-detail-copy">
          <h2 id="pe-detail-title" aria-label="The beauty is in the detail."><HeadingLine>The beauty is in the detail.</HeadingLine></h2>
          <p>Fabric quality, texture and colour come together through thoughtful textile craftsmanship.</p>
        </div>
      </section>
      </div>
    </section>
    <div className="pe-gallery">
      <h2 className="ec-wrap pe-gallery-title">Collections</h2>
      <HomeProductShowcase items={products} showIntro={false} />
    </div>
    <section className="pe-bespoke">
      <div className="ec-wrap pe-bespoke-inner">
        <div className="pe-bespoke-copy">
          <h2>Tailored to your requirements.</h2>
          <p>We offer bespoke manufacturing for private label brands and custom design requirements. Our in-house design team works with you to create unique products tailored to your specifications.</p>
        </div>
        <ActionButton onClick={onBespoke}>Request a Quote</ActionButton>
      </div>
    </section>
    <div className="pe-end-rule" aria-hidden="true" />
  </section>;
}
