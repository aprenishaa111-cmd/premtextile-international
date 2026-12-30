import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import WovenImageTransition from './WovenImageTransition.jsx';
import './about-editorial.css';

gsap.registerPlugin(ScrollTrigger);

const topics = [
  {
    title: 'Quality', src: '/images/site/spinning.jpg', alt: 'Yarn production on the spinning floor',
    text: 'Quality is central to every product. Skilled craftsmanship and careful production help us deliver dependable home textiles.'
  },
  {
    title: 'Innovation', src: '/images/site/printing.jpg', alt: 'Fabric moving through the printing process',
    text: 'We use modern technology to develop fresh, functional designs and bring textile ideas into production.'
  },
  {
    title: 'Sustainability', src: '/prem-editorial/csr-solar.webp', alt: 'Solar energy installation',
    text: 'Our commitment to sustainability supports environmentally conscious and ethically responsible practices throughout the process.'
  }
];

export default function AboutEditorial() {
  const root = useRef(null);
  const tabs = useRef([]);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const el = root.current;
    const media = gsap.matchMedia();
    let mounted = true;
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const fabric = el.querySelector('.ae-fabric');
        gsap.fromTo(fabric.querySelector('.ae-fabric-mask'),
          { clipPath: 'inset(0 50% 0 50%)' },
          { clipPath: 'inset(0 0% 0 0%)', ease: 'power3.inOut',
            scrollTrigger: { trigger: fabric, start: 'top 92%', end: 'top 35%', scrub: .8, invalidateOnRefresh: true } });
        gsap.fromTo(fabric.querySelector('.ae-fabric-copy'), { x: -28, clipPath: 'inset(0 100% 0 0)' },
          { x: 0, clipPath: 'inset(0 0% 0 0)', ease: 'none',
            scrollTrigger: { trigger: fabric, start: 'top 95%', end: 'top 40%', scrub: .8 } });
        el.querySelectorAll('.ae-divider').forEach(line => {
          gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none',
            scrollTrigger: { trigger: line, start: 'top 98%', end: 'top 70%', scrub: .8 } });
        });
      }, el);
      return () => ctx.revert();
    });
    document.fonts?.ready.then(() => { if (mounted) ScrollTrigger.refresh(); });
    return () => { mounted = false; media.revert(); };
  }, []);

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.ae-word > span', { yPercent: 105 }, {
        yPercent: 0, stagger: .025, duration: .5, ease: 'power3.out'
      });
    }, root);
    return () => ctx.revert();
  }, [active]);

  const keyTab = (event, i) => {
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (i + 1) % topics.length;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (i + topics.length - 1) % topics.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = topics.length - 1;
    if (next === undefined) return;
    event.preventDefault(); setActive(next); tabs.current[next]?.focus();
  };

  return <div className="about-editorial" ref={root}>
    <section className="ae-quality" aria-labelledby="ae-quality-title">
      <div className="ae-inner">
        <h2 id="ae-quality-title">Quality, Innovation &amp; Sustainability</h2>
        <div className="ae-quality-grid">
          <WovenImageTransition images={topics} active={active} />
          <div className="ae-topics">
            <div role="tablist" aria-label="Our approach" aria-orientation="vertical" className="ae-tab-list">
              {topics.map((topic, i) => <button type="button" role="tab" key={topic.title}
                id={'ae-tab-' + i} aria-controls={'ae-panel-' + i} aria-selected={active === i}
                tabIndex={active === i ? 0 : -1} ref={node => { tabs.current[i] = node; }}
                onKeyDown={e => keyTab(e, i)} onClick={() => setActive(i)}
                onPointerEnter={e => { if (e.pointerType === 'mouse') setActive(i); }}>
                {topic.title}
              </button>)}
            </div>
            {topics.map((topic, i) => <div key={topic.title} role="tabpanel" id={'ae-panel-' + i}
              aria-labelledby={'ae-tab-' + i} hidden={active !== i} className="ae-panel">
              <p>{topic.text.split(' ').map((word, j) => <span key={j}>{j > 0 && ' '}
                <span className="ae-word"><span>{word}</span></span></span>)}</p>
            </div>)}
          </div>
        </div>
      </div>
    </section>
    <div className="ae-divider" aria-hidden="true" />
    <section className="ae-fabric ae-inner" aria-labelledby="ae-fabric-title">
      <div className="ae-fabric-copy">
        <h2 id="ae-fabric-title">Our diverse fabric blends</h2>
        <p>Prem Textiles International specializes in various fabric blends to meet diverse customer preferences and needs.</p>
      </div>
      <div className="ae-fabric-mask">
        <img src="/images/cotton-fold.jpg" alt="Folded cotton fabric" loading="lazy" decoding="async" />
      </div>
    </section>
    <div className="ae-divider" aria-hidden="true" />
  </div>;
}
