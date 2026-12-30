import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import * as THREE from 'three';

// Generate a small signed-distance texture for each distinct glyph.
function glyphTexture(char, family) {
  const canvas = document.createElement('canvas');
  const w = canvas.width = 80, h = canvas.height = 80;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.font = '48px ' + family;
  ctx.fillStyle = '#fff';
  ctx.fillText(char, 10, 57);
  const pixels = ctx.getImageData(0, 0, w, h);
  const inside = new Uint8Array(w * h);
  for (let i = 0; i < inside.length; i++) inside[i] = pixels.data[i * 4 + 3] > 127 ? 1 : 0;
  const distance = target => {
    const d = Float32Array.from(inside, v => v === target ? 0 : 1000);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (x) d[i] = Math.min(d[i], d[i - 1] + 1);
      if (y) d[i] = Math.min(d[i], d[i - w] + 1);
      if (x && y) d[i] = Math.min(d[i], d[i - w - 1] + 1.414);
      if (x < w - 1 && y) d[i] = Math.min(d[i], d[i - w + 1] + 1.414);
    }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (x < w - 1) d[i] = Math.min(d[i], d[i + 1] + 1);
      if (y < h - 1) d[i] = Math.min(d[i], d[i + w] + 1);
      if (x < w - 1 && y < h - 1) d[i] = Math.min(d[i], d[i + w + 1] + 1.414);
      if (x && y < h - 1) d[i] = Math.min(d[i], d[i + w - 1] + 1.414);
    }
    return d;
  };
  const a = distance(0), b = distance(1);
  for (let i = 0; i < inside.length; i++) {
    const v = Math.round(255 * Math.max(0, Math.min(1, .5 + (a[i] - b[i]) / 12)));
    pixels.data.set([v, v, v, 255], i * 4);
  }
  ctx.putImageData(pixels, 0, 0);
  return new THREE.CanvasTexture(canvas);
}

export default function ProductDepthType({ children }) {
  const root = useRef(null), host = useRef(null);
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = root.current, mount = host.current, label = el.querySelector('span');
    let renderer, scene, camera, frame, tween, observer, disposed = false;
    const meshes = [], materials = [], textures = [];
    const cleanup = () => {
      cancelAnimationFrame(frame); tween?.kill(); observer?.disconnect();
      el.classList.remove('pd-type-ready');
      meshes.forEach(m => m.geometry.dispose());
      materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose());
      renderer?.dispose(); renderer?.domElement.remove();
    };
    const init = () => {
      if (disposed) return;
      try {
        const box = el.getBoundingClientRect(), style = getComputedStyle(label);
        if (!box.width || !box.height) return;
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(box.width, box.height);
        mount.appendChild(renderer.domElement);
        scene = new THREE.Scene();
        const distance = 900;
        camera = new THREE.PerspectiveCamera(2 * Math.atan(box.height / (2 * distance)) * 180 / Math.PI, box.width / box.height, 1, 3000);
        camera.position.z = distance;
        const size = parseFloat(style.fontSize), scale = size / 48;
        const measure = document.createElement('canvas').getContext('2d');
        measure.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
        const metrics = measure.measureText('Mg');
        const baseline = metrics.fontBoundingBoxAscent || size * .9;
        const node = label.firstChild;
        const cache = new Map();
        const chars = Array.from(node.textContent);
        let offset = 0;
        chars.forEach((char, index) => {
          const length = char.length;
          const range = document.createRange();
          range.setStart(node, offset); range.setEnd(node, offset + length);
          const rect = range.getBoundingClientRect(); offset += length;
          if (!char.trim()) return;
          if (!cache.has(char)) {
            const texture = glyphTexture(char, style.fontFamily);
            textures.push(texture);
            const material = new THREE.ShaderMaterial({
              uniforms: { map: { value: texture }, ink: { value: new THREE.Color(style.color) } },
              transparent: true, depthWrite: false,
              vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
              fragmentShader: `uniform sampler2D map; uniform vec3 ink; varying vec2 vUv;
                void main(){float d=texture2D(map,vUv).r; float a=smoothstep(.46,.54,d);
                gl_FragColor=vec4(ink,a);
                #include <colorspace_fragment>
                }`
            });
            materials.push(material); cache.set(char, material);
          }
          const mesh = new THREE.Mesh(new THREE.PlaneGeometry(80 * scale, 80 * scale), cache.get(char));
          const x = rect.left - box.left + 30 * scale - box.width / 2;
          const y = box.height / 2 - (rect.top - box.top + baseline + (40 - 57) * scale);
          mesh.userData = { x, y, index };
          scene.add(mesh); meshes.push(mesh);
        });
        const progress = { value: 0 };
        const render = () => {
          meshes.forEach(m => {
            const p = Math.max(0, Math.min(1, (progress.value - m.userData.index * .035) / .65));
            m.position.set(m.userData.x, m.userData.y, -180 * (1 - p));
            m.visible = p > 0;
          });
          renderer.render(scene, camera);
        };
        render(); el.classList.add('pd-type-ready');
        tween = gsap.to(progress, { value: chars.length * .035 + .65, duration: 1.4, ease: 'power2.out', onUpdate: render,
          onComplete: () => { el.classList.remove('pd-type-ready'); } });
        observer = new ResizeObserver(() => { if (el.clientWidth !== Math.round(box.width)) cleanup(); });
        observer.observe(el);
      } catch { cleanup(); }
    };
    document.fonts?.ready.then(init) ?? init();
    return () => { disposed = true; cleanup(); };
  }, []);
  return <span className="pd-depth-type" ref={root}><span>{children}</span><span className="pd-type-canvas" ref={host} aria-hidden="true" /></span>;
}
