import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

export default function CsrPhoto({ name, alt, eager = false }) {
  const frame = useRef(null);
  const api = useRef(null);
  useLayoutEffect(() => {
    const el = frame.current;
    const img = el.querySelector('img');
    let renderer, texture, geometry, material, observer, disposed = false;
    const draw = () => {
      if (!renderer || !texture || !img.naturalWidth) return;
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      if (renderer.domElement.width !== Math.floor(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.floor(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
      material.uniforms.uAspect.value.set(w / h, img.naturalWidth / img.naturalHeight);
      renderer.render(scene, camera);
      el.classList.add('csr-photo--ready');
    };
    let scene, camera;
    const init = () => {
      if (img.naturalWidth) el.style.setProperty('--csr-image-ratio', String(img.naturalWidth / img.naturalHeight));
      if (disposed || !img.naturalWidth || renderer || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        el.appendChild(renderer.domElement);
        renderer.domElement.setAttribute('aria-hidden', 'true');
        scene = new THREE.Scene();
        camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
        texture = new THREE.Texture(img);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.needsUpdate = true;
        geometry = new THREE.PlaneGeometry(2, 2);
        material = new THREE.ShaderMaterial({
          uniforms: { uImage: { value: texture }, uAspect: { value: new THREE.Vector2(1, 1) }, uZoom: { value: 1.06 }, uDrift: { value: 0 }, uReveal: { value: 1 }, uDirection: { value: 0 } },
          vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.0,1.0);}',
          fragmentShader: `uniform sampler2D uImage; uniform vec2 uAspect; uniform float uZoom; uniform float uDrift; uniform float uReveal; uniform float uDirection; varying vec2 vUv;
          void main(){float edge=uDirection<0.5?vUv.x:(uDirection<1.5?1.0-vUv.x:abs(vUv.x-0.5)*2.0);
          if(edge>uReveal) discard;
          vec2 crop=vec2(min(uAspect.x/uAspect.y,1.0),min(uAspect.y/uAspect.x,1.0));
          vec2 uv=(vUv-0.5)*crop/uZoom+0.5; uv.y+=uDrift;
          gl_FragColor=texture2D(uImage,uv);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          }`
        });
        scene.add(new THREE.Mesh(geometry, material));
        api.current = values => {
          if (!material) return;
          material.uniforms.uZoom.value = values.zoom;
          material.uniforms.uDrift.value = values.drift;
          material.uniforms.uReveal.value = values.reveal ?? 1;
          material.uniforms.uDirection.value = values.direction ?? 0;
          draw();
        };
        observer = new ResizeObserver(draw);
        observer.observe(el);
        draw();
      } catch {
        el.classList.remove('csr-photo--ready');
      }
    };
    img.addEventListener('load', init);
    if (img.complete) init();
    return () => {
      disposed = true;
      img.removeEventListener('load', init);
      observer?.disconnect();
      api.current = null;
      geometry?.dispose(); material?.dispose(); texture?.dispose();
      renderer?.dispose(); renderer?.domElement.remove();
      el.classList.remove('csr-photo--ready');
    };
  }, [name]);
  useLayoutEffect(() => {
    const el = frame.current;
    el.csrUpdate = values => api.current?.(values);
    return () => { delete el.csrUpdate; };
  }, []);
  return <div className="csr-photo" ref={frame}>
    <img src={'/prem-editorial/' + name} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
  </div>;
}
