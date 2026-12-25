import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './product-scroll-sequence.css';

gsap.registerPlugin(ScrollTrigger);
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => v * v * (3 - 2 * v);
const mix = (a, b, t) => a + (b - a) * t;

function RollingTitle({ text }) {
  const root = useRef(null);
  const previous = useRef(text);
  const oldText = previous.current;
  useLayoutEffect(() => {
    previous.current = text;
    if (oldText === text || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline();
      timeline.to('.product-title-roll__previous', { yPercent: -45, opacity: 0, filter: 'blur(2px)', duration: .2, ease: 'power2.in' }, 0);
      timeline.fromTo('.product-title-roll__current', { yPercent: 45, opacity: 0, filter: 'blur(2px)' },
        { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: .38, ease: 'power2.out' }, .08);
    }, root);
    return () => ctx.revert();
  }, [text]);
  return <h3 ref={root} className="product-title-roll" aria-label={text}>
    {oldText !== text && <span className="product-title-roll__previous" aria-hidden="true">{oldText}</span>}
    <span className="product-title-roll__current" aria-hidden="true">{text}</span>
  </h3>;
}

function CollectionLink({ item }) {
  const label = 'View ' + item.name;
  const move = event => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mag-x', ((event.clientX - box.left) / box.width - .5) * 7 + 'px');
    event.currentTarget.style.setProperty('--mag-y', ((event.clientY - box.top) / box.height - .5) * 5 + 'px');
  };
  const reset = event => {
    event.currentTarget.style.removeProperty('--mag-x');
    event.currentTarget.style.removeProperty('--mag-y');
  };
  return <a className="collection-view" href={'/products/' + item.id} aria-label={label}
    onPointerMove={move} onPointerLeave={reset}>
    <span className="collection-view__label" aria-hidden="true">{Array.from(label).map((letter, i) =>
      <span className="collection-view__mask" key={i} style={{ '--i': i }}>
        <span>{letter === ' ' ? '\u00a0' : letter}</span><span>{letter === ' ' ? '\u00a0' : letter}</span>
      </span>)}</span>
    <span className="collection-view__arrow" aria-hidden="true">↗</span>
  </a>;
}

export default function ProductScrollSequence({ items }) {
  const section = useRef(null);
  const stage = useRef(null);
  const cards = useRef([]);
  const copy = useRef(null);
  const strip = useRef(null);
  const trigger = useRef(null);
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setStill(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);

  useLayoutEffect(() => {
    if (still) return undefined;
    const state = { progress: 0 };
    let last = -1;
    const draw = () => {
      if (!stage.current) return;
      const w = stage.current.clientWidth;
      const h = stage.current.clientHeight;
      const mobile = window.innerWidth < 700;
      const sw = Math.max(24, (w - 7 * 8) / 8);
      const stripTop = (mobile ? 82 : 90) + sw * .7 + 8;
      const stripBottom = stripTop + sw * .7;
      if (strip.current) {
        strip.current.style.top = (stripTop - sw * .7) + 'px';
        strip.current.style.setProperty('--thumb-width', sw + 'px');
      }
      const gap = mobile ? 14 : 24;
      const available = h - stripBottom - gap - (mobile ? 195 : 24);
      const bw = Math.max(40, Math.min(mobile ? w * .56 : w * .36, available / 1.4, 480));
      const focusY = stripBottom + gap + bw * .7 + (mobile ? 0 : Math.max(0, available - bw * 1.4) / 2);
      if (copy.current) {
        if (mobile) copy.current.style.top = (focusY + bw * .7 + 12) + 'px';
        else copy.current.style.removeProperty('top');
      }
      const pos = Math.min(.999999, state.progress) * items.length;
      const cur = Math.min(items.length - 1, Math.floor(pos));
      const f = pos - cur;
      cards.current.forEach((el, i) => {
        if (!el) return;
        const k = i === cur ? ease(clamp(f / .3)) * (i === items.length - 1 ? 1 : 1 - ease(clamp((f - .82) / .18))) : 0;
        const x = mix(w / 2 + (i - 3.5) * (sw + 8), mobile ? w / 2 : w * .28, k);
        const y = mix(stripTop, focusY, k);
        const width = mix(sw, bw, k);
        el.style.width = width + 'px';
        el.style.height = width * 1.4 + 'px';
        el.style.transform = 'translate3d(' + (x - width / 2) + 'px,' + (y - width * .7) + 'px,0) rotateY(' + k * 360 + 'deg)';
        el.style.zIndex = k > 0 ? '2' : '1';
        el.classList.toggle('is-featured', k > .55);
      });
      if (cur !== last) { last = cur; setActive(cur); }
      const v = ease(clamp((f - .2) / .15)) * (cur === items.length - 1 ? 1 : 1 - ease(clamp((f - .78) / .12)));
      if (copy.current) {
        copy.current.style.opacity = String(v);
        copy.current.style.transform = 'translateY(' + (1 - v) * 30 + 'px)';
      }
    };
    const context = gsap.context(() => {
      const tween = gsap.to(state, {
        progress: 1, ease: 'none', onUpdate: draw,
        scrollTrigger: {
          trigger: section.current, pin: stage.current, start: 'top top',
          end: () => '+=' + window.innerHeight * items.length * 1.25,
          scrub: 1, invalidateOnRefresh: true, onRefresh: draw
        }
      });
      trigger.current = tween.scrollTrigger;
      draw();
    }, section);
    return () => {
      context.revert();
      trigger.current = null;
      cards.current.forEach((el) => { el?.removeAttribute('style'); el?.classList.remove('is-featured'); });
      copy.current?.removeAttribute('style');
    };
  }, [items, still]);

  const visit = (i) => {
    const t = trigger.current;
    if (!t) return;
    window.scrollTo({ top: t.start + (t.end - t.start) * (i + .55) / items.length, behavior: 'smooth' });
  };

  if (still) return <div className="product-sequence-static">
    {items.map((item) => <a key={item.id} href={'/products/' + item.id}>
      <img src={'/' + item.src} alt="" loading="lazy" />
      <strong>{item.name}</strong><span>{item.description}</span>
    </a>)}
  </div>;

  return <section className="product-sequence" ref={section} aria-label="Product collections">
    <div className="product-sequence__stage" ref={stage}>
      <div className="product-sequence__strip" ref={strip} aria-hidden="true">
        {items.map((item, i) => <button type="button" tabIndex={-1} key={item.id} onClick={() => visit(i)}>
          <img src={'/' + item.src} alt="" />
        </button>)}
      </div>
      {items.map((item, i) => <button type="button" key={item.id}
        ref={(el) => { cards.current[i] = el; }} className="product-sequence__card"
        aria-label={'Show ' + item.name} onClick={() => visit(i)}>
        <img src={'/' + item.src} alt="" />
        <span className="product-sequence__number">{item.num}</span><span className="product-sequence__name">{item.name}</span>
      </button>)}
      <div className="product-sequence__copy" ref={copy}>
        <p className="source-label">{items[active].num} / 08</p>
        <RollingTitle text={items[active].name} />
        <p>{items[active].description}</p>
        <CollectionLink item={items[active]} />
      </div>
    </div>
  </section>;
}
