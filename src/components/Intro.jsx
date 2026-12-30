import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './intro-reveal.css';

export default function Intro({ onImagesStart, onEnter }) {
  const root = useRef(null);
  const callbacks = useRef({ onImagesStart, onEnter });
  const skip = useRef(() => {});
  callbacks.current = { onImagesStart, onEnter };

  useLayoutEffect(() => {
    const el = root.current;
    let finished = false, started = false;
    const start = () => {
      if (!started) { started = true; callbacks.current.onImagesStart(); }
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      start();
      callbacks.current.onEnter();
    };
    skip.current = finish;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
    const fallback = window.setTimeout(finish, 4000);
    const button = el.querySelector('button');
    button.focus({ preventScroll: true });
    const key = event => {
      if (event.key === 'Escape') { event.preventDefault(); finish(); }
      if (event.key === 'Tab') { event.preventDefault(); button.focus(); }
    };
    const resize = () => finish();
    document.addEventListener('keydown', key);
    window.addEventListener('resize', resize);

    const ctx = gsap.context(() => {
      const mark = el.querySelector('.intro-reveal__mark');
      const frame = el.querySelector('.intro-reveal__photo');
      const slices = el.querySelectorAll('.intro-reveal__slice');
      const full = el.querySelector('.intro-reveal__full');
      const target = document.querySelector('.site-header .nav_logo-img')?.getBoundingClientRect();
      const source = mark.getBoundingClientRect();
      const x = target ? target.left + target.width / 2 - source.left - source.width / 2 : -innerWidth * .4;
      const y = target ? target.top + target.height / 2 - source.top - source.height / 2 : -innerHeight * .45;
      const scale = target ? target.width / source.width : .25;
      const tl = gsap.timeline({ onComplete: finish });
      tl.set(full, { autoAlpha: 0 }, 0)
        .fromTo(slices, { x: i => i % 2 ? 40 : -40, opacity: 0 }, {
          x: 0, opacity: 1, duration: .68, stagger: .075, ease: 'power3.out'
        }, .06)
        .set(full, { autoAlpha: 1 }, .95)
        .set(slices, { autoAlpha: 0 }, .95)
        .to(mark, { x, y, scale, duration: .72, ease: 'power3.inOut' }, 1.08)
        .fromTo(frame, { clipPath: 'inset(48% 48% 48% 48%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', duration: .65, ease: 'power3.inOut'
        }, 1.65)
        .fromTo('.intro-reveal__photo img', { scale: 1.09 }, {
          scale: 1, duration: .75, ease: 'power2.out'
        }, 1.65)
        .call(start, [], 2.23)
        .to(el, { clipPath: 'inset(0 0 100% 0)', duration: .62, ease: 'power3.inOut' }, 2.23);
    }, el);
    return () => {
      clearTimeout(fallback);
      document.removeEventListener('keydown', key);
      window.removeEventListener('resize', resize);
      ctx.revert();
    };
  }, []);

  return <div className="intro-reveal" ref={root} role="dialog" aria-modal="true" aria-label="Prem Textiles International introduction">
    <div className="intro-reveal__photo" aria-hidden="true"><img src="/images/site/hero.jpg" alt="" /></div>
    <div className="intro-reveal__mark" aria-hidden="true">
      {[0, 1, 2].map(i => <div key={i} className="intro-reveal__slice">
        <img src="/prem_logo_sharp_white.png" alt="" />
      </div>)}
      <img className="intro-reveal__full" src="/prem_logo_sharp_white.png" alt="" />
    </div>
    <button className="intro-reveal__skip" type="button" onClick={() => skip.current()}>Skip</button>
  </div>;
}
