import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import * as THREE from 'three';

export default function ProductDepthImage({ src, alt }) {
  const frame = useRef(null), image = useRef(null), host = useRef(null);
  useLayoutEffect(() => {
    const el = frame.current, img = image.current, mount = host.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let renderer, scene, camera, mesh, texture, material, geometry, tween, observer, visibility;
    let active = false, disposed = false;
    const state = { x: 0, y: 0, targetX: 0, targetY: 0, progress: 0 };
    const draw = () => {
      if (!renderer || !mesh) return;
      state.x += (state.targetX - state.x) * .08;
      state.y += (state.targetY - state.y) * .08;
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.left = -w / 2; camera.right = w / 2;
      camera.top = h / 2; camera.bottom = -h / 2; camera.updateProjectionMatrix();
      const ratio = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const zoom = 1.08 - .04 * state.progress;
      mesh.scale.set(img.naturalWidth * ratio * zoom, img.naturalHeight * ratio * zoom, 1);
      mesh.position.set(state.x * w * .015 + (1 - state.progress) * w * .035, state.y * h * .015, 0);
      material.uniforms.uProgress.value = state.progress;
      renderer.render(scene, camera);
      if (active && !document.hidden && (Math.abs(state.x - state.targetX) + Math.abs(state.y - state.targetY) > .001 || state.progress < 1)) {
        if (!listening) { gsap.ticker.add(draw); listening = true; }
      } else if (listening) { gsap.ticker.remove(draw); listening = false; }
    };
    let listening = false;
    const start = () => { if (!listening && active && !document.hidden) { gsap.ticker.add(draw); listening = true; } };
    const stop = () => { gsap.ticker.remove(draw); listening = false; };
    const move = e => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      state.targetX = (e.clientX - r.left) / r.width * 2 - 1;
      state.targetY = 1 - (e.clientY - r.top) / r.height * 2;
      start();
    };
    const leave = () => { state.targetX = state.targetY = 0; start(); };
    const visible = () => { if (document.hidden || !active) stop(); else start(); };
    const init = () => {
      if (disposed || renderer || !img.naturalWidth) return;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        mount.appendChild(renderer.domElement);
        scene = new THREE.Scene();
        camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10);
        camera.position.z = 2;
        texture = new THREE.Texture(img); texture.colorSpace = THREE.SRGBColorSpace; texture.needsUpdate = true;
        geometry = new THREE.PlaneGeometry(1, 1, 24, 24);
        material = new THREE.ShaderMaterial({
          uniforms: { image: { value: texture }, uProgress: { value: 0 } },
          vertexShader: `varying vec2 vUv; uniform float uProgress;
            void main(){vUv=uv; vec3 p=position;
              p.x += sin(uv.y*3.14159)*.008*(1.0-uProgress);
              gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
          fragmentShader: `uniform sampler2D image; varying vec2 vUv;
            void main(){gl_FragColor=texture2D(image,vUv);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }`
        });
        mesh = new THREE.Mesh(geometry, material); scene.add(mesh);
        draw(); mount.classList.add('pd-image-ready');
        tween = gsap.fromTo(mount, { clipPath: 'inset(0 0 0 100%)' }, {
          clipPath: 'inset(0 0 0 0%)', duration: 1.2, ease: 'power3.inOut'
        });
        gsap.to(state, { progress: 1, duration: 1.2, ease: 'power2.out', onUpdate: () => { draw(); } });
      } catch { mount.classList.remove('pd-image-ready'); }
    };
    observer = new ResizeObserver(() => draw()); observer.observe(el);
    visibility = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; visible(); });
    visibility.observe(el);
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', visible);
    img.addEventListener('load', init); if (img.complete) init();
    return () => {
      disposed = true; stop(); tween?.kill(); gsap.killTweensOf(state);
      observer.disconnect(); visibility.disconnect(); img.removeEventListener('load', init);
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', visible);
      geometry?.dispose(); material?.dispose(); texture?.dispose(); renderer?.dispose(); renderer?.domElement.remove();
      mount.classList.remove('pd-image-ready');
    };
  }, [src]);
  return <figure className="pd-image" ref={frame}>
    <img ref={image} src={src} alt={alt} fetchPriority="high" />
    <div ref={host} className="pd-image-canvas" aria-hidden="true" />
  </figure>;
}
