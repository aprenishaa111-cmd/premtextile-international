import { useLayoutEffect, useRef, useState } from 'react';
import { Scene, OrthographicCamera, PlaneGeometry, MeshBasicMaterial, Mesh, TextureLoader, WebGLRenderer, SRGBColorSpace } from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCTS } from '../data/site.js';

gsap.registerPlugin(ScrollTrigger);
export const galleryImages = PRODUCTS.filter(product => product.image).slice(0, 6).map(product => product.image);
const factoryImage = '/images/site/hero.jpg';

function FactoryFrame({ frame }) {
  const host = useRef(null);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = host.current;
    let renderer, texture, geometry, material, observer, resizeFrame = 0, dead = false, failed = false;
    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
    camera.position.z = 1;
    const fail = () => { failed = true; if (!dead) setReady(false); };
    const resize = () => {
      if (!renderer || !texture?.image || dead || failed) return;
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const imageAspect = texture.image.width / texture.image.height, aspect = w / h;
      const x = Math.min(1, aspect / imageAspect), y = Math.min(1, imageAspect / aspect);
      texture.repeat.set(x, y);
      texture.offset.set((1 - x) / 2, (1 - y) / 2);
      renderer.setSize(w, h, false);
      try { renderer.render(scene, camera); } catch { fail(); }
    };
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = SRGBColorSpace;
      renderer.debug.onShaderError = fail;
      el.appendChild(renderer.domElement);
      renderer.domElement.setAttribute('aria-hidden', 'true');
      renderer.domElement.addEventListener('webglcontextlost', fail);
      geometry = new PlaneGeometry(2, 2);
      texture = new TextureLoader().load(factoryImage, loaded => {
        if (dead) { loaded.dispose(); return; }
        loaded.colorSpace = SRGBColorSpace;
        material = new MeshBasicMaterial({ map: loaded });
        scene.add(new Mesh(geometry, material));
        resize();
        if (!failed) setReady(true);
      }, undefined, fail);
      observer = new ResizeObserver(() => {
        cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(resize);
      });
      observer.observe(el);
    } catch { fail(); }
    return () => {
      dead = true;
      cancelAnimationFrame(resizeFrame);
      observer?.disconnect();
      renderer?.domElement.removeEventListener('webglcontextlost', fail);
      renderer?.domElement.remove();
      geometry?.dispose(); material?.dispose(); texture?.dispose(); renderer?.dispose();
    };
  }, []);
  return <figure ref={frame} className={'hero-gallery__factory' + (ready ? ' is-ready' : '')}>
    <img src={factoryImage} alt="Aerial view of the Prem Textiles factory surrounded by trees"
      width="1920" height="1080" fetchPriority="high" decoding="async" />
    <div className="hero-gallery__canvas" ref={host} aria-hidden="true" />
  </figure>;
}

export default function HeroGallery({ ready }) {
  const root = useRef(null), frame = useRef(null);
  useLayoutEffect(() => {
    if (!ready) return;
    const el = root.current;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(el.querySelector('.hero-gallery__side--left'), { x: -90 }, { x: 0, duration: 1, delay: .3, ease: 'power3.out' });
        gsap.fromTo(el.querySelector('.hero-gallery__side--right'), { x: 90 }, { x: 0, duration: 1, delay: .3, ease: 'power3.out' });
        const tracks = [...el.querySelectorAll('.hero-gallery__track')].map((track, i) =>
          gsap.fromTo(track, { xPercent: i ? -50 : 0 }, {
            xPercent: i ? 0 : -50, duration: 42, ease: 'none', repeat: -1
          }));
        el._pauseGallery = paused => tracks.forEach(tween => tween.paused(paused));
        gsap.to(frame.current, { width: '100%', ease: 'none', scrollTrigger: {
          trigger: el, start: 'top 20%', end: 'top top', scrub: .8, invalidateOnRefresh: true
        } });
      }, el);
      const enter = event => { if (event.pointerType === 'mouse') el._pauseGallery?.(true); };
      const leave = () => el._pauseGallery?.(false);
      el.addEventListener('pointerenter', enter);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave);
        delete el._pauseGallery; ctx.revert();
      };
    });
    return () => media.revert();
  }, [ready]);

  return <div className="hero-gallery" ref={root}>
    {[0, 1].map(side => <div key={side} className={'hero-gallery__side hero-gallery__side--' + (side ? 'right' : 'left')} aria-hidden="true">
      <div className="hero-gallery__track">
        {[0, 1].map(copy => <div className="hero-gallery__group" key={copy}>
          {galleryImages.slice(side * 3, side * 3 + 3).map(src =>
            <div className="hero-gallery__tile" key={src}><img src={src} alt="" loading="eager" decoding="async" /></div>)}
        </div>)}
      </div>
    </div>)}
    <FactoryFrame frame={frame} />
  </div>;
}
