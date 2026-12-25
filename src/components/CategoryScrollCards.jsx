import { useLayoutEffect, useRef } from 'react';
import './category-scroll-cards.css';

const base = import.meta.env.BASE_URL;
const asset = (path) => /^(https?:|\/)/.test(path) ? path : `${base}${path}`;
const clamp = (value) => Math.max(0, Math.min(1, value));
const ease = (value) => value * value * (3 - 2 * value);
const mix = (a, b, t) => a + (b - a) * t;

export default function RollingProductGrid({ items }) {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const ringRef = useRef(null);
  const cardsRef = useRef([]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const ring = ringRef.current;
    const cards = cardsRef.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!section || !pin || !ring || motion.matches) return undefined;

    let progress = 0;
    let shown = 0;
    let drag = 0;
    let goal = 0;
    let pointer = null;
    let startX = 0;
    let startGoal = 0;
    let frame = 0;
    let last = 0;
    let visible = false;
    let dragged = false;
    let wheelSum = 0;
    let wheelLocked = false;
    let wheelTimer = 0;

    const measureScroll = () => {
      progress = clamp(-section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - window.innerHeight));
    };

    const draw = () => {
      const width = pin.clientWidth;
      const height = pin.clientHeight;
      const cardWidth = Math.min(190, width * .21, height * .22);
      const cardHeight = cardWidth * 1.45;
      const radius = cardWidth * 1.75;
      const entry = ease(clamp(shown / .3));
      const bend = ease(clamp((shown - .4) / .45));

      cards.forEach((card, index) => {
        if (!card) return;
        const col = index % 4;
        const row = index >> 2;
        const gridX = (col - 1.5) * (cardWidth + 14);
        const gridY = (row - .5) * (cardHeight + 14);
        const from = (col < 2 ? -1 : 1) * (width * .8 + col * 40);
        const angle = ((index * 45 + drag + 180) % 360 + 360) % 360 - 180;
        const radians = angle * Math.PI / 180;
        const x = mix(mix(from, gridX, entry), Math.sin(radians) * radius, bend);
        const y = mix(gridY, 0, bend);
        const z = mix(0, Math.cos(radians) * radius - radius * .6, bend);
        card.style.width = `${cardWidth}px`;
        card.style.height = `${cardHeight}px`;
        card.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,${z}px) rotateY(${angle * bend}deg) rotateZ(${(1 - entry) * (col < 2 ? -200 : 200)}deg)`;
        card.classList.toggle('is-back', bend > .5 && Math.cos(radians) < 0);
      });
      ring.style.transform = `rotateX(${-12 * bend}deg)`;
    };

    const loop = (now) => {
      frame = 0;
      if (!visible || document.hidden) { last = 0; return; }
      const dt = last ? Math.min(50, now - last) : 16;
      last = now;
      shown += (progress - shown) * (1 - Math.exp(-dt / 220));
      drag += (goal - drag) * (1 - Math.exp(-dt / 110));
      draw();
      frame = window.requestAnimationFrame(loop);
    };
    const start = () => {
      if (visible && !document.hidden && !frame) frame = window.requestAnimationFrame(loop);
    };
    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    };
    const visibility = () => { if (document.hidden) stop(); else start(); };
    const down = (event) => {
      if (event.button !== 0) return;
      pointer = { id: event.pointerId, x: event.clientX };
      startX = event.clientX;
      startGoal = goal = Math.round(goal / 45) * 45;
      dragged = false;
    };
    const move = (event) => {
      if (!pointer || event.pointerId !== pointer.id) return;
      if (Math.abs(event.clientX - startX) > 10) {
        dragged = true;
        if (!pin.hasPointerCapture(event.pointerId)) pin.setPointerCapture(event.pointerId);
      }
      goal += (event.clientX - pointer.x) * .4;
      pointer.x = event.clientX;
    };
    const up = (event) => {
      if (!pointer || event.pointerId !== pointer.id) return;
      const dx = event.clientX - startX;
      let nearest = Math.round(goal / 45);
      if (Math.abs(dx) > 10 && nearest === Math.round(startGoal / 45)) nearest += Math.sign(dx);
      goal = nearest * 45;
      pointer = null;
    };
    const click = (event) => {
      if (dragged && event.detail !== 0) { event.preventDefault(); event.stopPropagation(); }
      dragged = false;
    };
    const wheel = (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => { wheelLocked = false; wheelSum = 0; }, 150);
      if (wheelLocked) return;
      wheelSum -= event.deltaX;
      if (Math.abs(wheelSum) < 12) return;
      wheelLocked = true;
      goal = (Math.round(goal / 45) + Math.sign(wheelSum)) * 45;
    };
    const key = (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      goal += event.key === 'ArrowLeft' ? -45 : 45;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { measureScroll(); start(); } else stop();
    });
    measureScroll();
    shown = progress;
    draw();
    observer.observe(section);
    window.addEventListener('scroll', measureScroll, { passive: true });
    window.addEventListener('resize', measureScroll);
    document.addEventListener('visibilitychange', visibility);
    pin.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    pin.addEventListener('click', click, true);
    pin.addEventListener('wheel', wheel, { passive: false });
    pin.addEventListener('keydown', key);

    return () => {
      observer.disconnect();
      stop();
      window.clearTimeout(wheelTimer);
      window.removeEventListener('scroll', measureScroll);
      window.removeEventListener('resize', measureScroll);
      document.removeEventListener('visibilitychange', visibility);
      pin.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      pin.removeEventListener('click', click, true);
      pin.removeEventListener('wheel', wheel);
      pin.removeEventListener('keydown', key);
      cards.forEach((card) => {
        if (!card) return;
        card.style.removeProperty('width');
        card.style.removeProperty('height');
        card.style.removeProperty('transform');
        card.classList.remove('is-back');
      });
      ring.style.removeProperty('transform');
    };
  }, [items]);

  return (
    <section ref={sectionRef} className="rolling-grid" aria-label="Product collections">
      <div ref={pinRef} className="rolling-grid__pin" tabIndex={0} aria-label="Product card slider">
        <div ref={ringRef} className="rolling-grid__ring">
          {items.map((item, index) => (
            <a
              key={item.id}
              ref={(element) => { cardsRef.current[index] = element; }}
              className="rolling-grid__card"
              href={`/products/${item.id}`}
              aria-label={`View ${item.name}`}
              onDragStart={(event) => event.preventDefault()}
            >
              <img src={asset(item.src)} alt="" draggable="false" width="900" height="1200" onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }} />
              <span className="rolling-grid__number" aria-hidden="true">{item.num || String(index + 1).padStart(2, '0')}</span>
              <span className="rolling-grid__name">{item.id === 'sustainable-products' ? 'Sustainable products' : item.name}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

