import { useLayoutEffect, useRef } from 'react';
import { Scene, OrthographicCamera, PlaneGeometry, ShaderMaterial, Mesh, TextureLoader, WebGLRenderer, SRGBColorSpace } from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const defaultSource = '/images/site/weaving.jpg';

export default function WeavingReveal({ src = defaultSource, alt = 'Rows of weaving machines on the Prem Textiles production floor in Karur',
  loadReveal = false, parallax = true, className = '' }) {
  const frame = useRef(null);
  const canvasHost = useRef(null);

  useLayoutEffect(() => {
    const el = frame.current;
    const host = canvasHost.current;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const progress = { value: 0 };
      let renderer, geometry, material, texture, resize;
      let dead = false, ready = false, failed = false;
      const scene = new Scene();
      const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
      camera.position.z = 1;
      const uniforms = {
        imageMap: { value: null }, reveal: { value: 0 }, zoom: { value: 1.08 }, pan: { value: 0 }
      };
      const fallback = () => {
        failed = true;
        el.classList.remove('is-webgl-ready');
      };
      const draw = () => {
        if (dead) return;
        const p = progress.value;
        const shift = loadReveal || !parallax ? 0 : Math.sin(p * Math.PI) * 20;
        const height = el.clientHeight || 1;
        const zoom = 1.08 - .08 * p + 2 * shift / height;
        el.style.setProperty('--reveal', p);
        el.style.setProperty('--image-zoom', zoom);
        el.style.setProperty('--image-pan', shift + 'px');
        uniforms.reveal.value = p;
        uniforms.zoom.value = zoom;
        uniforms.pan.value = shift / height;
        if (ready && !failed) {
          try { renderer.render(scene, camera); } catch { fallback(); }
        }
      };
      try {
        renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = SRGBColorSpace;
        renderer.debug.onShaderError = fallback;
        host.appendChild(renderer.domElement);
        geometry = new PlaneGeometry(2, 2);
        material = new ShaderMaterial({
          uniforms, transparent: true, depthTest: false, depthWrite: false,
          vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
          fragmentShader: `uniform sampler2D imageMap;
            uniform float reveal; uniform float zoom; uniform float pan; varying vec2 vUv;
            void main() {
              if (vUv.x > reveal) discard;
              vec2 uv = (vUv - .5) / zoom + .5;
              uv.y += pan / zoom;
              gl_FragColor = texture2D(imageMap, clamp(uv, 0., 1.));
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }`
        });
        scene.add(new Mesh(geometry, material));
        resize = () => {
          if (dead) return;
          renderer.setSize(el.clientWidth || 1, el.clientHeight || 1);
          draw();
        };
        const observer = new ResizeObserver(resize);
        observer.observe(el);
        el._weavingObserver = observer;
        renderer.domElement.addEventListener('webglcontextlost', fallback);
        texture = new TextureLoader().load(src, loaded => {
          if (dead) { loaded.dispose(); return; }
          loaded.colorSpace = SRGBColorSpace;
          uniforms.imageMap.value = loaded;
          ready = true;
          resize();
          if (!failed) el.classList.add('is-webgl-ready');
        }, undefined, fallback);
        resize();
      } catch { fallback(); }

      const ctx = gsap.context(() => {
        if (loadReveal) {
          gsap.to(progress, { value: 1, duration: 1.5, ease: 'power3.inOut', onUpdate: draw });
        } else {
          gsap.to(progress, {
            value: 1, ease: 'none', onUpdate: draw,
            scrollTrigger: {
              trigger: el, start: 'clamp(top 85%)',
              end: () => Math.max(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * .85) + window.innerHeight * .5,
              scrub: .8, invalidateOnRefresh: true, onRefresh: draw
            }
          });
        }
        draw();
      }, el);
      return () => {
        dead = true; ctx.revert();
        el._weavingObserver?.disconnect();
        delete el._weavingObserver;
        renderer?.domElement.removeEventListener('webglcontextlost', fallback);
        renderer?.domElement.remove();
        geometry?.dispose(); material?.dispose(); texture?.dispose(); renderer?.dispose();
        el.classList.remove('is-webgl-ready');
        ['--reveal', '--image-zoom', '--image-pan'].forEach(key => el.style.removeProperty(key));
      };
    });
    return () => media.revert();
  }, [src, loadReveal, parallax]);

  return <figure className={'home-story__frame ' + className} ref={frame}>
    <div className="home-story__fallback">
      <img src={src} alt={alt} loading="eager" fetchPriority="high" decoding="async" />
    </div>
    <div className="home-story__webgl" ref={canvasHost} aria-hidden="true" />
  </figure>;
}
