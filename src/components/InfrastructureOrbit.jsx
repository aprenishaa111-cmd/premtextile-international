import { useLayoutEffect, useRef, useState } from 'react';
import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, MeshBasicMaterial,
  Mesh, TextureLoader, SRGBColorSpace, Vector3
} from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function InfrastructureOrbit({ stages }) {
  const root = useRef(null), viewport = useRef(null), canvasHost = useRef(null);
  const buttons = useRef([]), lastButton = useRef(null);
  const [ready, setReady] = useState(false);
  const [hover, setHover] = useState(-1);
  const [selected, setSelected] = useState(-1);
  const interaction = useRef({ hover: -1, selected: -1 });
  const pick = i => {
    lastButton.current = buttons.current[i];
    interaction.current.selected = i;
    setSelected(i);
  };
  const close = () => {
    interaction.current.selected = -1;
    setSelected(-1);
    requestAnimationFrame(() => lastButton.current?.focus({ preventScroll: true }));
  };

  useLayoutEffect(() => {
    const el = viewport.current, host = canvasHost.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || !window.IntersectionObserver || !window.ResizeObserver) return;
    let renderer;
    try { renderer = new WebGLRenderer({ alpha: true, antialias: true }); }
    catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = SRGBColorSpace;
    host.appendChild(renderer.domElement);
    const scene = new Scene(), camera = new PerspectiveCamera(45, 1, .1, 100);
    const geometry = new PlaneGeometry(1, 1);
    const materials = [], textures = [];
    const meshes = stages.map(() => {
      const material = new MeshBasicMaterial({ color: 0xffffff, transparent: true });
      materials.push(material);
      const mesh = new Mesh(geometry, material);
      scene.add(mesh);
      return mesh;
    });
    let dead = false, failed = false, loaded = 0, visible = false, frame = 0, last = 0;
    let w = 0, h = 0, angle = 0, target = 0, velocity = 0, drag = null, suppress = false;
    let px = 0, py = 0, tx = 0, ty = 0;
    const progress = { value: 0 };
    const vector = new Vector3();
    const right = new Vector3(), cameraUp = new Vector3();
    const bounds = mesh => {
      mesh.updateMatrixWorld();
      const corners = [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,y]) =>
        vector.set(x,y,0).applyMatrix4(mesh.matrixWorld).project(camera).clone());
      const xs = corners.map(v => (v.x + 1)*w/2), ys = corners.map(v => (1-v.y)*h/2);
      return { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys), dx: 0, dy: 0 };
    };
    const loader = new TextureLoader();
    stages.forEach((stage, i) => {
      loader.load(stage.src, texture => {
        if (dead || failed) { texture.dispose(); return; }
        texture.colorSpace = SRGBColorSpace;
        textures.push(texture);
        materials[i].map = texture;
        materials[i].needsUpdate = true;
        if (++loaded === stages.length) { setReady(true); start(); }
      }, undefined, () => {
        failed = true;
        if (!dead) setReady(false);
      });
    });
    const resize = () => {
      w = el.clientWidth; h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.position.z = Math.max(8, 6.8 / camera.aspect);
      camera.updateProjectionMatrix();
    };
    const render = stamp => {
      frame = 0;
      if (dead || failed || !visible || document.hidden || !w || !h) return;
      const dt = last ? Math.min(.04, (stamp - last) / 1000) : .016;
      last = stamp;
      const ease = 1 - Math.exp(-dt * 8);
      px += (tx - px) * ease; py += (ty - py) * ease;
      const focus = interaction.current.selected, over = interaction.current.hover;
      if (!drag) {
        target += velocity * dt;
        velocity *= Math.exp(-dt * 5);
        if (focus < 0 && over < 0 && Math.abs(velocity) < .02) target += dt * .035;
      }
      angle += (target - angle) * (1 - Math.exp(-dt * 7));
      camera.position.x = px * .18;
      camera.position.y = 1.05 - py * .12;
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
      const radius = Math.min(6, camera.aspect * 2.75);
      const size = w < 600 ? 1.02 : 1.55;
      meshes.forEach((mesh, i) => {
        const a = i * Math.PI * 2 / meshes.length + angle;
        const lift = focus === i || over === i ? 1 : 0;
        mesh.userData.lift = (mesh.userData.lift || 0) + (lift - (mesh.userData.lift || 0)) * ease;
        const l = mesh.userData.lift;
        const p = progress.value;
        // Start as an open photographic arrangement, then converge on the spatial axis.
        const x = Math.cos(a) * radius, y = Math.sin(a) * 1.7, z = Math.sin(a + .5) * 1.15;
        const fromX = i === 11 ? 0 : (i % 2 ? 1 : -1) * (radius + 2);
        const fromY = i === 11 ? 0 : ((i % 3) - 1) * 1.6;
        const focused = focus === i ? l : 0;
        mesh.position.set((fromX * (1-p) + x*p) * (1-focused),
          (fromY*(1-p) + y*p) * (1-focused), (z*p + l*.6) * (1-focused) + focused*1.2);
        mesh.rotation.y = Math.cos(a) * .10 * p;
        const scale = (i === 11 ? 1 + (1-p)*.45 : 1) * (1 + l*.1) * (1 + focused*1.05);
        materials[i].opacity = focus >= 0 && focus !== i ? .22 : 1;
        mesh.scale.set(size * scale, size * .64 * scale, 1);
      });
      // Separate projected photographs where the ellipse foreshortens at its ends.
      const rects = meshes.map(bounds);
      if (progress.value > .95 && focus < 0) {
        for (let pass = 0; pass < 6; pass++) {
          for (let i = 0; i < rects.length; i++) for (let j = i+1; j < rects.length; j++) {
            const a = rects[i], b = rects[j];
            const ox = Math.min(a.r,b.r) - Math.max(a.l,b.l) + 5;
            const oy = Math.min(a.b,b.b) - Math.max(a.t,b.t) + 5;
            if (ox <= 0 || oy <= 0) continue;
            if (ox < oy) {
              const d = (a.l < b.l ? -1 : 1) * ox / 2;
              a.l += d; a.r += d; a.dx += d; b.l -= d; b.r -= d; b.dx -= d;
            } else {
              const d = (a.t < b.t ? -1 : 1) * oy / 2;
              a.t += d; a.b += d; a.dy += d; b.t -= d; b.b -= d; b.dy -= d;
            }
          }
        }
      }
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      cameraUp.setFromMatrixColumn(camera.matrixWorld, 1);
      meshes.forEach((mesh, i) => {
        const r = rects[i];
        const unit = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.distanceTo(mesh.position) / h;
        mesh.position.addScaledVector(right, r.dx * unit).addScaledVector(cameraUp, -r.dy * unit);
        const button = buttons.current[i];
        if (button) {
          button.style.left = r.l + 'px';
          button.style.top = r.t + 'px';
          button.style.width = Math.max(1, r.r-r.l) + 'px';
          button.style.height = Math.max(1, r.b-r.t) + 'px';
          button.style.zIndex = String(Math.round(100 + mesh.position.z*10 + (mesh.userData.lift || 0)*20));
        }
      });
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    function start() { if (!frame && visible && loaded === stages.length && !document.hidden && !failed) { last = 0; frame = requestAnimationFrame(render); } }
    function stop() { cancelAnimationFrame(frame); frame = 0; }
    const move = e => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX-r.left)/r.width*2-1; ty = (e.clientY-r.top)/r.height*2-1;
      if (drag && drag.id === e.pointerId) {
        const dx = e.clientX-drag.x;
        if (Math.abs(e.clientX-drag.start)>6) drag.moved = true;
        if (drag.moved) {
          if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
          target += dx * .008; velocity = Math.max(-2,Math.min(2,dx*.35));
        }
        drag.x = e.clientX;
      }
    };
    const down = e => { if (e.button !== 0) return; suppress = false; velocity = 0; drag = { id:e.pointerId, x:e.clientX, start:e.clientX, moved:false }; };
    const up = e => { if (!drag || drag.id !== e.pointerId) return; suppress = drag.moved; drag = null; };
    const leave = () => { tx = ty = 0; };
    const clickCapture = e => { if (suppress) { e.preventDefault(); e.stopPropagation(); suppress = false; } };
    const observer = new ResizeObserver(resize);
    observer.observe(el); resize();
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); else stop(); }, { rootMargin: '100px' });
    intersection.observe(el);
    const visibility = () => document.hidden ? stop() : start();
    el.addEventListener('pointermove', move); el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', leave); el.addEventListener('click', clickCapture, true);
    document.addEventListener('visibilitychange', visibility);
    const ctx = gsap.context(() => {
      gsap.fromTo(progress, { value: 0 }, { value: 1, ease:'none',
        scrollTrigger: { trigger: el, start:'top 95%', end:'top 35%', scrub: .8 } });
    }, root);
    return () => {
      dead = true; stop(); ctx.revert(); observer.disconnect(); intersection.disconnect();
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      el.removeEventListener('pointerleave', leave); el.removeEventListener('click', clickCapture, true);
      document.removeEventListener('visibilitychange', visibility);
      textures.forEach(t => t.dispose()); materials.forEach(m => m.dispose()); geometry.dispose();
      renderer.dispose(); renderer.domElement.remove(); scene.clear();
    };
  }, [stages]);

  const caption = selected >= 0 ? selected : hover;
  return <section ref={root} className="infra-cinema__orbit" aria-labelledby="infra-orbit-title"
    onKeyDown={e => { if (e.key === 'Escape' && selected >= 0) close(); }}>
    <div className="container"><h2 id="infra-orbit-title">Manufacturing in focus</h2></div>
    <div ref={viewport} className={'infra-orbit__viewport' + (ready ? ' is-ready' : '')}>
      <div ref={canvasHost} className="infra-orbit__canvas" aria-hidden="true" />
      <div className="infra-orbit__buttons">
        {stages.map((stage, i) => <button type="button" key={stage.no} ref={el => { buttons.current[i] = el; }}
          aria-label={stage.no + ' ' + stage.stage} aria-pressed={selected === i}
          onPointerEnter={e => { if (e.pointerType === 'mouse') { interaction.current.hover = i; setHover(i); } }}
          onPointerLeave={() => { interaction.current.hover = -1; setHover(-1); }}
          onFocus={() => { interaction.current.hover = i; setHover(i); }}
          onBlur={() => { interaction.current.hover = -1; setHover(-1); }}
          onClick={() => pick(i)}>
          <img src={stage.src} alt="" loading="lazy" /><span>{stage.no} · {stage.stage}</span>
        </button>)}
      </div>
    </div>
    <div className="container infra-orbit__caption" aria-live={selected >= 0 ? 'polite' : 'off'}>
      {caption >= 0 && <><h3>{stages[caption].no} · {stages[caption].stage}</h3>
        {selected >= 0 && <><p>{stages[selected].text}</p><button type="button" onClick={close}>Return to orbit</button></>}
      </>}
    </div>
  </section>;
}
