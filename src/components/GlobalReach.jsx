import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MARKETS } from '../data/site.js';
import './global-reach.css';

gsap.registerPlugin(ScrollTrigger);
const markers = ['Karur, India', 'Since 1977', '15+ active markets', '12 production stages'];

function RollText({ text }) {
  return <span className="reach-roll" aria-label={text}>
    {Array.from(text).map((letter, i) => <span className="reach-roll__cell" key={i} aria-hidden="true" style={{ '--char': i }}>
      <span className="reach-roll__track"><span>{letter === ' ' ? '\u00a0' : letter}</span><span>{letter === ' ' ? '\u00a0' : letter}</span></span>
    </span>)}
  </span>;
}

export default function GlobalReach() {
  const root = useRef(null);
  const count = useRef(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const number = { value: 0 };
        gsap.to(number, {
          value: 15, ease: 'none',
          onUpdate: () => { if (count.current) count.current.textContent = Math.round(number.value) + '+'; },
          scrollTrigger: { trigger: root.current, start: 'top 90%', end: 'top 38%', scrub: .7 }
        });
        gsap.fromTo('.reach-heading-line', { yPercent: 105 }, {
          yPercent: 0, stagger: .09, ease: 'power2.out',
          scrollTrigger: { trigger: '.reach-heading', start: 'top 92%', end: 'bottom 62%', scrub: .7 }
        });
        gsap.fromTo('.reach-description', { filter: 'blur(3px)', opacity: .55 }, {
          filter: 'blur(0px)', opacity: 1, ease: 'none',
          scrollTrigger: { trigger: '.reach-description', start: 'top 95%', end: 'top 65%', scrub: .7 }
        });
        gsap.fromTo('.reach-rule', { scaleX: 0, transformOrigin: 'left' }, {
          scaleX: 1, ease: 'none', stagger: .08,
          scrollTrigger: { trigger: root.current, start: 'top 92%', end: 'top 52%', scrub: .7 }
        });
        gsap.fromTo('.reach-country .reach-roll__track', { yPercent: 0 }, {
          yPercent: -50, ease: 'none', stagger: .002,
          scrollTrigger: { trigger: '.reach-countries', start: 'top 95%', end: 'bottom 75%', scrub: .7 }
        });
        gsap.fromTo('.reach-marker .reach-roll__track', { yPercent: 0 }, {
          yPercent: -50, ease: 'none', stagger: .003,
          scrollTrigger: { trigger: '.reach-markers', start: 'top 95%', end: 'top 60%', scrub: .7 }
        });
      }, root);
      return () => {
        ctx.revert();
        if (count.current) count.current.textContent = '15+';
      };
    });
    return () => media.revert();
  }, []);

  return <section className="global-reach" ref={root} aria-labelledby="reach-title">
    <div className="global-reach__layout">
      <div className="global-reach__intro">
        <p className="eyebrow"><span className="eyebrow__num">02</span><span>Global Reach</span></p>
        <h3 id="reach-title" className="reach-heading" aria-label="Trusted by Clients Across the Globe">
          <span><span className="reach-heading-line">Trusted by Clients</span></span>
          <span><span className="reach-heading-line">Across the Globe</span></span>
        </h3>
        <p className="reach-description">Prem Textiles International partners with retailers, importers, and home furnishing brands across established global markets, delivering reliable quality from Karur to the world.</p>
        <p className="global-reach__count"><strong ref={count} aria-hidden="true">15+</strong><span>active markets</span><span className="sr-only">15+ active markets</span></p>
      </div>
      <ul className="reach-countries" aria-label="Export markets">
        {MARKETS.map(([code, name]) => <li className="reach-country" key={code} tabIndex={0}>
          <span className="reach-country__code">{code}</span><RollText text={name} />
        </li>)}
      </ul>
    </div>
    <div className="reach-rule" aria-hidden="true" />
    <ul className="reach-markers" aria-label="A few markers of our story">
      {markers.map((text, i) => <li className="reach-marker" key={text} tabIndex={0}>
        <span className="reach-marker__number">0{i + 1}</span><RollText text={text} />
      </li>)}
    </ul>
  </section>;
}

