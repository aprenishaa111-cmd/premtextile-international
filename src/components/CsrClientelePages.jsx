import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import content from '../data/editorial-content.json';
import { MARKETS } from '../data/site.js';
import './csr-clientele.css';
export { default as CsrPage } from './CsrStory.jsx';

gsap.registerPlugin(ScrollTrigger);
const image = (name) => '/prem-editorial/' + name;

function useEditorialMotion(root) {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.utils.toArray('.ec-mask').forEach((mask) => {
          gsap.fromTo(mask.children, { yPercent: 80 }, {
            yPercent: 0, duration: .75, ease: 'power3.out',
            scrollTrigger: { trigger: mask, start: 'top 94%', once: true }
          });
        });
        gsap.utils.toArray('.ec-photo').forEach((frame, index) => {
          const img = frame.querySelector('img');
          if (frame.classList.contains('ec-photo--enter')) {
            gsap.fromTo(frame, { clipPath: 'inset(0 0 0 100%)' }, {
              clipPath: 'inset(0 0 0 0%)', duration: .9, ease: 'power3.out',
              scrollTrigger: { trigger: frame, start: 'top 95%', once: true }
            });
            gsap.fromTo(img, { xPercent: 12 }, {
              xPercent: 0, duration: .95, ease: 'power3.out',
              scrollTrigger: { trigger: frame, start: 'top 95%', once: true }
            });
          }
          const csr = root.current.classList.contains('ec-csr');
          const direction = csr && index % 2 ? -1 : 1;
          if (csr) {
            gsap.fromTo(img, { filter: 'blur(3px)' }, {
              filter: 'blur(0px)', duration: .8, ease: 'power2.out',
              scrollTrigger: { trigger: frame, start: 'top 94%', once: true }
            });
          }
          gsap.fromTo(img, { scale: csr ? 1.03 : 1.02, yPercent: -direction }, {
            scale: csr ? 1.15 : 1.14, yPercent: direction * (csr ? 3 : 1), ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true }
          });
        });
        gsap.utils.toArray('.ec-copy').forEach((el) => {
          gsap.fromTo(el, { opacity: .65, filter: 'blur(2px)', y: 10 }, {
            opacity: 1, filter: 'blur(0px)', y: 0, duration: .65, ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 94%', once: true }
          });
        });
        gsap.utils.toArray('.ec-country').forEach((el, i) => {
          gsap.fromTo(el, { x: 16, opacity: .65 }, {
            x: 0, opacity: 1, duration: .45, delay: (i % 5) * .045, ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 95%', once: true }
          });
        });
        gsap.utils.toArray('.ec-logo-board').forEach((board) => {
          gsap.fromTo(board, { clipPath: 'inset(0 100% 0 0)' }, {
            clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'power3.inOut',
            scrollTrigger: { trigger: board, start: 'top 92%', once: true }
          });
        });
      }, root);
      return () => ctx.revert();
    });
    return () => media.revert();
  }, [root]);
}

function Mask({ as: Tag = 'h2', children, className = '' }) {
  return <Tag className={className}><span className="ec-mask"><span>{children}</span></span></Tag>;
}

function RollingStat({ value, label }) {
  const number = useRef(null);
  useLayoutEffect(() => {
    const el = number.current;
    const target = parseInt(value, 10);
    const suffix = value.slice(String(target).length);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      // A counter already on screen must remain at its readable final value.
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      const counter = { value: 0 };
      const ctx = gsap.context(() => {
        gsap.to(counter, {
          value: target, duration: 1, ease: 'power2.out',
          onUpdate: () => { el.textContent = Math.round(counter.value) + suffix; },
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onComplete: () => { el.textContent = value; }
        });
      });
      return () => { ctx.revert(); el.textContent = value; };
    });
    return () => { media.revert(); el.textContent = value; };
  }, [value]);
  return <div className="ec-stat"><strong aria-label={value}>
    <span ref={number} aria-hidden="true">{value}</span>
  </strong><span>{label}</span></div>;
}

function Partnership({ cards }) {
  const [active, setActive] = useState(0);
  return <div className="ec-accordion">{cards.map((card, i) => <article key={card[0].text}>
    <h3><button type="button" id={'partner-button-' + i} aria-expanded={active === i}
      aria-controls={'partner-panel-' + i} onClick={() => setActive(active === i ? -1 : i)}>
      <span>{card[0].text}</span><span aria-hidden="true">{active === i ? '−' : '+'}</span>
    </button></h3>
    <div id={'partner-panel-' + i} role="region" aria-labelledby={'partner-button-' + i}
      className={'ec-panel' + (active === i ? ' is-open' : '')} inert={active !== i}>
      <div>{card.slice(1).map((b, j) => <p key={j}>{b.text}</p>)}</div>
    </div>
  </article>)}</div>;
}

export function ClientelePage() {
  const root = useRef(null);
  useEditorialMotion(root);
  const blocks = content.clientele.sections[1].blocks;
  const first = blocks.findIndex(b => b.tag === 'h3');
  const intro = blocks.slice(0, first);
  const cards = [];
  blocks.slice(first).forEach(b => {
    if (b.tag === 'h3') cards.push([b]);
    else cards[cards.length - 1].push(b);
  });
  const statement = cards.shift();
  return <div ref={root} className="ec-page ec-clientele" data-header-theme="light">
    <section className="ec-wrap ec-clientele__intro">
      <div><Mask as="h1" className="ec-title">Clientele</Mask>
        <p className="ec-lead ec-copy">{content.clientele.heading[1].text}</p>
      </div>
      <figure className="ec-photo ec-photo--enter"><img src={image('clientele-header.jpg')} alt="Architectural exterior" fetchPriority="high" /></figure>
    </section>
    <section className="ec-band ec-reach"><div className="ec-wrap">
      <Mask>{content.clientele.sections[0].blocks[1].text}</Mask>
      <div className="ec-reach__copy">{content.clientele.sections[0].blocks.filter(b => b.tag === 'p').map(b => <p className="ec-copy" key={b.text}>{b.text}</p>)}</div>
      <div className="ec-stats">{[['25+', 'Export Markets'], ['1977', 'Legacy Since'], ['8', 'Product Categories']].map(([n, label]) =>
        <RollingStat value={n} label={label} key={label} />)}</div>
      <ul className="ec-countries" aria-label="Export markets">{MARKETS.map(([code, name]) =>
        <li className="ec-country" key={code} tabIndex={0}><span className="ec-country__roll"><span>{name}</span><span aria-hidden="true">{name}</span></span></li>)}</ul>
    </div></section>
    <section className="ec-wrap ec-customers">
      {intro.filter(b => b.tag === 'h2').map(b => <Mask key={b.text}>{b.text}</Mask>)}
      {intro.filter(b => b.tag === 'p').map(b => <p className="ec-copy" key={b.text}>{b.text}</p>)}
      <figure className="ec-logo-board"><img src={image('clientele-brands.png')} alt="Customer brand logos" loading="lazy" /></figure>
    </section>
    <section className="ec-band ec-partnership"><div className="ec-wrap ec-partnership__grid">
      <div><Mask>{statement[0].text}</Mask>
        <ul>{statement.slice(1).filter(b => b.tag === 'li').map(b => <li key={b.text}>{b.text}</li>)}</ul>
      </div>
      <Partnership cards={cards} />
    </div></section>
  </div>;
}
