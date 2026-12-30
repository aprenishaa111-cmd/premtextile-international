import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import './home-bespoke.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

export default function HomeBespoke({ onBespoke }) {
  const root = useRef(null);
  const action = useRef(null);

  useLayoutEffect(() => {
    const section = root.current;
    const button = action.current;
    const media = gsap.matchMedia();
    let alive = true;

    media.add('(prefers-reduced-motion: no-preference)', () => {
      let split;
      const ctx = gsap.context(() => {
        split = SplitText.create(section.querySelector('.hb-description'), {
          type: 'lines', mask: 'lines'
        });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section, start: 'top 95%', end: 'top 38%',
            scrub: 0.8, invalidateOnRefresh: true
          }
        });
        tl.fromTo('.hb-ground', { clipPath: 'inset(0 50% 0 50%)' },
          { clipPath: 'inset(0 0% 0 0%)', duration: 1, ease: 'power3.inOut' }, 0)
          .fromTo('.hb-label', { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0 0% 0 0)', duration: .55, ease: 'power3.inOut' }, .2)
          .fromTo('.hb-line:first-child > span', { xPercent: -105 },
            { xPercent: 0, duration: .8, ease: 'power3.inOut' }, .18)
          .fromTo('.hb-line:last-child > span', { xPercent: 105 },
            { xPercent: 0, duration: .8, ease: 'power3.inOut' }, .3)
          .fromTo('.hb-subtitle', { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0 0% 0 0)', duration: .55, ease: 'power3.inOut' }, .4)
          .fromTo(split.lines, { yPercent: 105 },
            { yPercent: 0, stagger: .12, duration: .6, ease: 'power3.inOut' }, .48)
          .fromTo('.hb-action-wrap', { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0 0% 0 0)', duration: .5, ease: 'power3.inOut' }, .7);

        gsap.fromTo('.hb-footer-line', { scaleX: 0 }, {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: section, start: 'bottom 90%', end: 'bottom 55%', scrub: .8 }
        });
        gsap.fromTo('.hb-footer-curtain', { clipPath: 'inset(0 50% 0 50%)' }, {
          clipPath: 'inset(0 0% 0 0%)', ease: 'power3.inOut',
          scrollTrigger: { trigger: section, start: 'bottom 80%', end: 'bottom 45%', scrub: .8 }
        });
      }, section);

      let moveX, moveY;
      const magnet = button.querySelector('.hb-magnet');
      moveX = gsap.quickTo(magnet, 'x', { duration: .35, ease: 'power3.out' });
      moveY = gsap.quickTo(magnet, 'y', { duration: .35, ease: 'power3.out' });
      const move = e => {
        if (e.pointerType !== 'mouse') return;
        const r = button.getBoundingClientRect();
        moveX((e.clientX - r.left - r.width / 2) * .16);
        moveY((e.clientY - r.top - r.height / 2) * .2);
      };
      const leave = () => { moveX(0); moveY(0); };
      button.addEventListener('pointermove', move);
      button.addEventListener('pointerleave', leave);
      return () => {
        button.removeEventListener('pointermove', move);
        button.removeEventListener('pointerleave', leave);
        moveX.tween.kill();
        moveY.tween.kill();
        ctx.revert();
        split?.revert();
      };
    });
    document.fonts?.ready.then(() => { if (alive) ScrollTrigger.refresh(); });
    return () => { alive = false; media.revert(); };
  }, []);

  return <section ref={root} className="home-bespoke" data-header-theme="dark" aria-labelledby="home-bespoke-title">
    <div className="hb-ground" aria-hidden="true" />
    <div className="hb-inner">
      <p className="hb-label">Bespoke Manufacturing</p>
      <h2 id="home-bespoke-title" className="hb-title">
        <span className="hb-line"><span>Your vision.</span></span>
        <span className="hb-line"><span>Our craftsmanship.</span></span>
      </h2>
      <div className="hb-support">
        <h3 className="hb-subtitle">Custom Orders &amp; Private Label</h3>
        <p className="hb-description">We offer bespoke manufacturing for private label brands and custom design requirements. Our in-house design team works with you to create unique products tailored to your specifications.</p>
        <div className="hb-action-wrap">
          <button ref={action} type="button" className="hb-action" onClick={onBespoke}>
            <span className="hb-magnet"><span>Request a Quote</span><span className="hb-arrow" aria-hidden="true">↗</span></span>
          </button>
        </div>
      </div>
    </div>
    <div className="hb-footer-curtain" aria-hidden="true" />
    <div className="hb-footer-line" aria-hidden="true" />
  </section>;
}
