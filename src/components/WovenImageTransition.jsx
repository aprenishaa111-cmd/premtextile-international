import { useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';

// The base photograph stays in the document throughout the transition.
export default function WovenImageTransition({ images, active }) {
  const root = useRef(null);
  const [base, setBase] = useState(active);
  const previous = useRef(active);
  const engine = useRef(null);
  const tween = useRef(null);

  useLayoutEffect(() => {
    const el = root.current;
    let renderer, geometry, material, observer, dead = false;
    const textures = [];
    const dispose = () => {
      observer?.disconnect();
      geometry?.dispose(); material?.dispose();
      textures.forEach(t => t?.dispose());
      renderer?.dispose(); renderer?.domElement.remove();
    };
    try {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
      geometry = new THREE.PlaneGeometry(2, 2);
      material = new THREE.ShaderMaterial({
        uniforms: {
          before: { value: null }, after: { value: null }, progress: { value: 0 },
          frameAspect: { value: 1 }, beforeAspect: { value: 1 }, afterAspect: { value: 1 }
        },
        vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `uniform sampler2D before; uniform sampler2D after;
          uniform float progress, frameAspect, beforeAspect, afterAspect;
          varying vec2 vUv;
          vec2 cover(vec2 uv,float aspect){
            return (uv-.5)*vec2(min(frameAspect/aspect,1.),min(aspect/frameAspect,1.))+.5;
          }
          void main(){
            float row=floor(min(vUv.y,.9999)*72.);
            float edge=mod(row,2.)<1.?vUv.x:1.-vUv.x;
            float p=clamp(progress*1.12-mod(row,3.)*.035,0.,1.);
            float mask=1.-smoothstep(p-.012,p+.012,edge);
            float wave=sin(vUv.y*110.+progress*12.)*.009*sin(progress*3.14159);
            vec2 shifted=vUv+vec2(wave,0.);
            vec4 a=texture2D(before,cover(vUv,beforeAspect));
            vec4 b=texture2D(after,cover(shifted,afterAspect));
            gl_FragColor=mix(a,b,mask);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`
      });
      scene.add(new THREE.Mesh(geometry, material));
      const draw = () => {
        if (dead || !el.clientWidth || !el.clientHeight) return;
        const ratio = renderer.getPixelRatio();
        if (renderer.domElement.width !== Math.floor(el.clientWidth * ratio) ||
            renderer.domElement.height !== Math.floor(el.clientHeight * ratio)) {
          renderer.setSize(el.clientWidth, el.clientHeight, false);
        }
        material.uniforms.frameAspect.value = el.clientWidth / el.clientHeight;
        if (material.uniforms.before.value && material.uniforms.after.value) renderer.render(scene, camera);
      };
      engine.current = { textures, material, draw };
      const loader = new THREE.TextureLoader();
      images.forEach((image, i) => {
        const texture = loader.load(image.src, loaded => {
          if (dead) { loaded.dispose(); return; }
          loaded.colorSpace = THREE.SRGBColorSpace;
          textures[i] = loaded;
        }, undefined, () => {});
        textures[i] = texture;
      });
      observer = new ResizeObserver(draw);
      observer.observe(el);
    } catch { engine.current = null; dispose(); }
    return () => {
      dead = true; tween.current?.kill(); engine.current = null; dispose();
    };
  }, [images]);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = active;
    if (from === active) return;
    tween.current?.kill();
    const el = root.current;
    const strips = [...el.querySelectorAll('.woven-strip')];
    const next = engine.current;
    const loaded = i => next?.textures[i]?.image?.complete && next.textures[i].image.naturalWidth > 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setBase(active); return; }
    const progress = { value: 0 };
    const webgl = !!(loaded(from) && loaded(active));
    if (webgl) {
      const u = next.material.uniforms;
      u.before.value = next.textures[from]; u.after.value = next.textures[active];
      const aspect = i => next.textures[i].image.naturalWidth / next.textures[i].image.naturalHeight;
      u.beforeAspect.value = aspect(from); u.afterAspect.value = aspect(active);
      el.classList.add('woven-webgl-active');
    }
    const update = () => {
      if (webgl) {
        next.material.uniforms.progress.value = progress.value;
        next.draw();
      } else {
        strips.forEach((strip, i) => {
          const top = i / strips.length * 100, bottom = 100 - (i + 1) / strips.length * 100;
          const cut = (1 - progress.value) * 100;
          strip.style.clipPath = i % 2
            ? `inset(${top}% 0% ${bottom}% ${cut}%)`
            : `inset(${top}% ${cut}% ${bottom}% 0%)`;
        });
      }
    };
    update();
    tween.current = gsap.to(progress, {
      value: 1, duration: 1, ease: 'power2.inOut', onUpdate: update,
      onComplete: () => { setBase(active); el.classList.remove('woven-webgl-active'); }
    });
    return () => { tween.current?.kill(); el.classList.remove('woven-webgl-active'); };
  }, [active, images]);

  return <div className="woven-transition" ref={root}>
    <img className="woven-base" src={images[base].src} alt={images[base].alt} />
    <div className="woven-strips" aria-hidden="true">
      {Array.from({ length: 32 }, (_, i) => <div className="woven-strip" key={i}
        style={{ clipPath: 'inset(100% 0 0 0)' }}><img src={images[active].src} alt="" /></div>)}
    </div>
  </div>;
}
