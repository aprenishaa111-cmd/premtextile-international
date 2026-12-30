import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { Scene, PerspectiveCamera } from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MARKETS } from '../data/site.js';
import './global-reach.css';

gsap.registerPlugin(ScrollTrigger);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const TAU = Math.PI * 2;
// Five names on each of three staggered, tilted elliptical planes.
const layers = [
  { rx: .43, ry: .38, z: -65, tilt: 32, size: .86, phase: -Math.PI / 2 },
  { rx: .34, ry: .30, z: 0, tilt: 28, size: 1, phase: -Math.PI / 2 + TAU / 10 },
  { rx: .245, ry: .225, z: 65, tilt: 22, size: 1.1, phase: -Math.PI / 2 + TAU / 20 }
];

function makeLabel(name) {
  const node = document.createElement('button');
  node.type = 'button';
  node.className = 'reach-orbit__label';
  node.setAttribute('aria-label', name);
  node.setAttribute('aria-pressed', 'false');
  const text = document.createElement('span');
  text.className = 'reach-orbit__word';
  text.setAttribute('aria-hidden', 'true');
  Array.from(name).forEach((char, i) => {
    const glyph = document.createElement('span');
    glyph.className = 'reach-orbit__glyph';
    glyph.style.setProperty('--i', i);
    glyph.textContent = char === ' ' ? '\u00a0' : char;
    text.appendChild(glyph);
  });
  node.appendChild(text);
  return node;
}

// Projected bounds are resolved before rendering, including the central statistic.
function arrange(points, w, h, centerW, centerH) {
  const gap = w < 600 ? 5 : 10;
  const bound = p => {
    p.x = clamp(p.x, p.w / 2 + 3, w - p.w / 2 - 3);
    p.y = clamp(p.y, p.h / 2 + 3, h - p.h / 2 - 3);
  };
  points.forEach(bound);
  for (let pass = 0; pass < 10; pass++) {
    let moved = false;
    for (const p of points) {
      const dx = p.x - w / 2, dy = p.y - h / 2;
      const ox = (p.w + centerW) / 2 + gap - Math.abs(dx);
      const oy = (p.h + centerH) / 2 + gap - Math.abs(dy);
      if (ox > 0 && oy > 0) {
        if (ox < oy && w > 600) p.x += (dx < 0 ? -1 : 1) * ox;
        else p.y += (dy < 0 ? -1 : 1) * oy;
        bound(p); moved = true;
      }
    }
    for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
      const a = points[i], b = points[j], dx = b.x - a.x, dy = b.y - a.y;
      const ox = (a.w + b.w) / 2 + gap - Math.abs(dx);
      const oy = (a.h + b.h) / 2 + gap - Math.abs(dy);
      if (ox > 0 && oy > 0) {
        if (ox < oy && w > 600) {
          const d = (dx < 0 ? -1 : 1) * ox / 2; a.x -= d; b.x += d;
        } else {
          const d = (dy < 0 ? -1 : 1) * oy / 2; a.y -= d; b.y += d;
        }
        bound(a); bound(b); moved = true;
      }
    }
    if (!moved) break;
  }
}

export default function GlobalReach() {
  const root = useRef(null), stage = useRef(null), host = useRef(null), count = useRef(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let dispose = () => {};
    const setup = () => {
      dispose();
      dispose = () => {};
      setReady(false);
      if (preference.matches || !window.ResizeObserver || !window.IntersectionObserver ||
          !window.CSS?.supports('transform-style', 'preserve-3d')) return;
      const el = stage.current, mount = host.current;
      let renderer;
      try { renderer = new CSS3DRenderer(); } catch { return; }
      const scene = new Scene(), camera = new PerspectiveCamera(45, 1, 1, 10000);
      const items = MARKETS.map(([, name], i) => {
        const node = makeLabel(name);
        const layer = Math.floor(i / 5);
        node.classList.add('reach-orbit__label--' + layer);
        const object = new CSS3DObject(node);
        scene.add(object);
        return { node, object, layer, i, hover: 0, w: 0, h: 0 };
      });
      renderer.domElement.className = 'reach-orbit__renderer';
      mount.appendChild(renderer.domElement);
      let width = 0, height = 0, focal = 0, frame = 0, visible = false, dead = false, previous = 0;
      let active = -1, selected = -1, drag = null, suppressClick = false;
      const pointer = { x: 0, y: 0, tx: 0, ty: 0, inside: false, mouse: false };
      const orbit = { angle: 0, target: 0, velocity: 0 };
      const progress = { value: 0 };
      const select = i => {
        selected = i;
        items.forEach((p, n) => p.node.setAttribute('aria-pressed', String(n === i)));
      };
      const resize = () => {
        width = el.clientWidth; height = el.clientHeight;
        if (!width || !height) return;
        focal = height / (2 * Math.tan(Math.PI / 8));
        camera.position.z = focal;
        camera.aspect = width / height;
        camera.far = Math.max(10000, focal * 4);
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
        renderer.render(scene, camera);
        items.forEach(p => { p.w = p.node.offsetWidth * 1.12; p.h = p.node.offsetHeight * 1.12; });
      };
      el.classList.add('reach-orbit--ready');
      const observer = new ResizeObserver(resize);
      observer.observe(el);
      resize();
      setReady(true);
      document.fonts?.ready.then(() => { if (!dead) { resize(); ScrollTrigger.refresh(); } });
      const render = stamp => {
        frame = 0;
        if (!visible || document.hidden || !width) return;
        const dt = previous ? clamp((stamp - previous) / 16.67, .1, 2) : 1;
        previous = stamp;
        const ease = 1 - Math.pow(.89, dt);
        pointer.x += (pointer.tx - pointer.x) * ease;
        pointer.y += (pointer.ty - pointer.y) * ease;
        if (!drag) {
          orbit.target += orbit.velocity * dt;
          orbit.velocity *= Math.pow(.90, dt);
        }
        orbit.angle += (orbit.target - orbit.angle) * (1 - Math.pow(.82, dt));
        camera.position.x = pointer.x * 12;
        camera.position.y = -pointer.y * 8;
        camera.rotation.set(-pointer.y * .006, -pointer.x * .006, 0);
        const mobile = width < 600;
        const points = items.map(p => {
          const layer = layers[p.layer];
          const angle = layer.phase + TAU * (p.i % 5) / 5 + orbit.angle;
          const x = width / 2 + Math.cos(angle) * width * layer.rx * (mobile ? .93 : 1);
          const y = height / 2 + Math.sin(angle) * height * layer.ry;
          const depth = layer.z + Math.sin(angle + .6) * layer.tilt;
          const dx = pointer.x * width / 2 + width / 2 - x;
          const dy = pointer.y * height / 2 + height / 2 - y;
          const distance = Math.hypot(dx, dy);
          const pull = pointer.inside ? Math.max(0, 1 - distance / 160) * .07 : 0;
          const target = p.i === active || p.i === selected ? 1 : 0;
          p.hover += (target - p.hover) * ease;
          return {
            x: x + dx * pull + pointer.x * depth / 10,
            y: y + dy * pull + pointer.y * depth / 12,
            z: depth + p.hover * 65,
            w: p.w, h: p.h
          };
        });
        if (pointer.mouse && pointer.inside && !drag && !document.activeElement?.matches(':focus-visible')) {
          const px = (pointer.tx + 1) * width / 2, py = (pointer.ty + 1) * height / 2;
          let nearest = -1, best = 18;
          points.forEach((p, i) => {
            const d = Math.hypot(Math.max(0, Math.abs(px - p.x) - p.w / 2), Math.max(0, Math.abs(py - p.y) - p.h / 2));
            if (d < best) { best = d; nearest = i; }
          });
          active = nearest;
        }
        arrange(points, width, height, count.current.offsetWidth + 10, count.current.offsetHeight + 10);
        items.forEach((p, i) => {
          const q = points[i], enter = 1 - progress.value;
          const direction = i % 2 ? 1 : -1;
          const x = q.x + direction * enter * (width + p.w);
          const y = q.y + enter * Math.sin(i * 2.4) * 38;
          const z = q.z - enter * 100;
          const scale = (focal - z) / focal;
          p.object.position.set((x - width / 2) * scale, (height / 2 - y) * scale, z);
          p.object.scale.setScalar(scale * (1 + p.hover * .075));
          p.node.style.zIndex = String(Math.round(150 + z));
          p.node.classList.toggle('is-active', p.hover > .2);
        });
        el.style.setProperty('--reach-x', pointer.x * 5 + 'px');
        el.style.setProperty('--reach-y', pointer.y * 4 + 'px');
        renderer.render(scene, camera);
        frame = requestAnimationFrame(render);
      };
      const start = () => { if (!frame && visible && !document.hidden) { previous = 0; frame = requestAnimationFrame(render); } };
      const stop = () => { cancelAnimationFrame(frame); frame = 0; };
      const move = e => {
        const r = el.getBoundingClientRect();
        pointer.tx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1);
        pointer.ty = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
        pointer.inside = true; pointer.mouse = e.pointerType !== 'touch';
        if (drag && drag.id === e.pointerId) {
          const dx = e.clientX - drag.x;
          if (Math.abs(e.clientX - drag.start) > 6) drag.moved = true;
          if (drag.moved) {
            const delta = dx / Math.max(width, 300) * Math.PI * 1.7;
            orbit.target += delta; orbit.velocity = clamp(delta, -.06, .06); active = -1;
          }
          drag.x = e.clientX;
        }
      };
      const down = e => {
        if (e.button !== 0) return;
        suppressClick = false; orbit.velocity = 0;
        drag = { id: e.pointerId, x: e.clientX, start: e.clientX, moved: false };
        (e.target.closest('.reach-orbit__label') || el).setPointerCapture(e.pointerId);
        move(e);
      };
      const up = e => {
        if (!drag || drag.id !== e.pointerId) return;
        suppressClick = drag.moved;
        if (drag.moved) select(-1);
        drag = null;
      };
      const leave = () => {
        pointer.tx = pointer.ty = 0; pointer.inside = false; active = -1;
        if (pointer.mouse) select(-1);
      };
      const cleanups = items.map(({ node, i }) => {
        const focus = () => { active = i; };
        const blur = () => { active = -1; };
        const click = () => {
          if (suppressClick) { suppressClick = false; return; }
          select(selected === i ? -1 : i);
        };
        const key = e => { if (e.key === 'Escape') { select(-1); node.blur(); } };
        node.addEventListener('focus', focus); node.addEventListener('blur', blur);
        node.addEventListener('click', click); node.addEventListener('keydown', key);
        return () => {
          node.removeEventListener('focus', focus); node.removeEventListener('blur', blur);
          node.removeEventListener('click', click); node.removeEventListener('keydown', key);
        };
      });
      el.addEventListener('pointermove', move); el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', leave);
      const visibility = () => { if (document.hidden) stop(); else start(); };
      document.addEventListener('visibilitychange', visibility);
      const intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start(); else { stop(); leave(); }
      }, { rootMargin: '100px' });
      intersection.observe(el);
      const ctx = gsap.context(() => {
        gsap.fromTo(progress, { value: 0 }, { value: 1, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 100%', end: 'top 36%', scrub: .8 } });
        gsap.fromTo('.reach-heading-word', { yPercent: 35 }, { yPercent: 0, stagger: .04,
          scrollTrigger: { trigger: root.current, start: 'top 95%', end: 'top 65%', scrub: .7 } });
        gsap.fromTo(count.current.querySelectorAll('.reach-digit__track'), { yPercent: 0 }, {
          yPercent: i => i === 0 ? -50 : -93.75, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 50%', scrub: .7 }
        });
      }, root);
      dispose = () => {
        dead = true; ctx.revert(); stop(); observer.disconnect(); intersection.disconnect();
        cleanups.forEach(fn => fn());
        el.removeEventListener('pointermove', move); el.removeEventListener('pointerdown', down);
        el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
        el.removeEventListener('pointerleave', leave);
        document.removeEventListener('visibilitychange', visibility);
        scene.clear(); renderer.domElement.remove(); el.classList.remove('reach-orbit--ready');
        el.style.removeProperty('--reach-x'); el.style.removeProperty('--reach-y');
      };
    };
    setup();
    preference.addEventListener('change', setup);
    return () => { preference.removeEventListener('change', setup); dispose(); };
  }, []);

  return <section className="global-reach" ref={root} aria-labelledby="reach-title">
    <div className="global-reach__intro">
      <h3 id="reach-title" className="reach-heading" aria-label="Trusted by Clients Across the Globe">
        {[['Trusted', 'by', 'Clients'], ['Across', 'the', 'Globe']].map((line, row) =>
          <Fragment key={row}>{row > 0 ? ' ' : null}<span className="reach-heading-line" aria-hidden="true">
            {line.map((word, i) => <Fragment key={word}>{i > 0 ? ' ' : null}
              <span className="reach-heading-mask"><span className="reach-heading-word">
                {Array.from(word, (char, j) => <span className="reach-heading-char" style={{ '--i': j }} key={j}>{char}</span>)}
              </span></span>
            </Fragment>)}
          </span></Fragment>)}
      </h3>
      <p className="reach-description">Prem Textiles International partners with retailers, importers, and home furnishing brands across established global markets, delivering reliable quality from Karur to the world.</p>
    </div>
    <div className="reach-orbit" ref={stage}>
      <div className="reach-orbit__scene" ref={host} role="group" aria-label="Export markets" />
      <p className="global-reach__count">
        <strong ref={count} aria-hidden="true">{[2, 16].map((length, i) =>
          <span className="reach-digit" key={i}><span className="reach-digit__track" style={{ '--final-step': i === 0 ? 1 : 15 }}>
            {Array.from({ length }, (_, n) => <span key={n}>{n % 10}</span>)}
          </span></span>)}+
        </strong>
        <span>Active Markets</span><span className="sr-only">15+ Active Markets</span>
      </p>
      {!ready && <ul className="reach-orbit__fallback" aria-label="Export markets">
        {MARKETS.map(([code, name]) => <li key={code}>{name}</li>)}
      </ul>}
    </div>
  </section>;
}
