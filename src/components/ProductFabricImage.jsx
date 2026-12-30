import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

const clamp = value => Math.max(0, Math.min(1, value));
const localProgress = (value, index, count) => clamp((value - index * .055) / (1 - (count - 1) * .055));

const ProductFabricImage = forwardRef(function ProductFabricImage({ src, alt, weave = false, eager = false }, ref) {
  const frame = useRef(null);
  const image = useRef(null);
  const canvasHost = useRef(null);
  const panels = useRef([]);
  const update = useRef(null);
  const count = weave ? 8 : 3;
  useImperativeHandle(ref, () => ({
    setProgress(value) { update.current?.(value); }
  }), []);

  useLayoutEffect(() => {
    const el = frame.current, img = image.current, host = canvasHost.current;
    let progress = 1, renderer, texture, geometry, material, scene, camera, observer, disposed = false;
    const draw = () => {
      if (!renderer || !material || !img.naturalWidth) return;
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      if (renderer.domElement.width !== Math.floor(w * renderer.getPixelRatio()) ||
          renderer.domElement.height !== Math.floor(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
      material.uniforms.uAspect.value.set(w / h, img.naturalWidth / img.naturalHeight);
      material.uniforms.uProgress.value = progress;
      renderer.render(scene, camera);
    };
    const setProgress = value => {
      progress = clamp(value);
      el.classList.toggle('is-revealing', progress < .999);
      panels.current.forEach((panel, i) => {
        if (!panel) return;
        const p = localProgress(progress, i, count);
        if (weave) {
          const top = i * 100 / count, bottom = 100 - (i + 1) * 100 / count;
          panel.style.clipPath = 'inset(' + top + '% ' + (i % 2 ? 0 : (1 - p) * 100) + '% ' + bottom + '% ' + (i % 2 ? (1 - p) * 100 : 0) + '%)';
        } else {
          const left = i * 100 / count, right = 100 - (i + p) * 100 / count;
          panel.style.clipPath = 'inset(0 ' + right + '% 0 ' + left + '%)';
        }
      });
      draw();
    };
    update.current = setProgress;
    const init = () => {
      if (disposed || !img.naturalWidth || renderer || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        host.appendChild(renderer.domElement);
        scene = new THREE.Scene();
        camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
        texture = new THREE.Texture(img);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.needsUpdate = true;
        geometry = new THREE.PlaneGeometry(2, 2);
        material = new THREE.ShaderMaterial({
          uniforms: { uImage: { value: texture }, uAspect: { value: new THREE.Vector2(1, 1) },
            uProgress: { value: progress }, uWeave: { value: weave ? 1 : 0 } },
          vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
          fragmentShader: `uniform sampler2D uImage; uniform vec2 uAspect; uniform float uProgress; uniform float uWeave; varying vec2 vUv;
          void main(){
            float count=mix(3.0,8.0,uWeave);
            float index=min(count-1.0,floor(mix(vUv.x,1.0-vUv.y,uWeave)*count));
            float p=clamp((uProgress-index*0.055)/(1.0-(count-1.0)*0.055),0.0,1.0);
            float x=mix(fract(vUv.x*count),vUv.x,uWeave);
            float reverse=mod(index,2.0)*uWeave;
            if(mix(x,1.0-x,reverse)>p) discard;
            vec2 crop=vec2(min(uAspect.x/uAspect.y,1.0),min(uAspect.y/uAspect.x,1.0));
            gl_FragColor=texture2D(uImage,(vUv-0.5)*crop+0.5);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`
        });
        scene.add(new THREE.Mesh(geometry, material));
        draw();
        el.classList.add('has-fabric-shader');
      } catch {
        el.classList.remove('has-fabric-shader');
      }
    };
    observer = new ResizeObserver(draw);
    observer.observe(el);
    img.addEventListener('load', init);
    if (img.complete) init();
    return () => {
      disposed = true; update.current = null;
      img.removeEventListener('load', init); observer.disconnect();
      geometry?.dispose(); material?.dispose(); texture?.dispose(); renderer?.dispose();
      renderer?.domElement.remove();
      el.classList.remove('is-revealing', 'has-fabric-shader');
    };
  }, [src, weave, count]);

  const move = event => {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = frame.current, box = el.getBoundingClientRect();
    el.style.setProperty('--fabric-x', ((event.clientX - box.left) / box.width - .5) * 4 + 'px');
    el.style.setProperty('--fabric-y', ((event.clientY - box.top) / box.height - .5) * 4 + 'px');
  };
  const leave = () => {
    frame.current?.style.removeProperty('--fabric-x');
    frame.current?.style.removeProperty('--fabric-y');
  };
  return <figure className={'pe-fabric ' + (weave ? 'pe-fabric--weave' : 'pe-fabric--fold')} ref={frame}
    onPointerMove={move} onPointerLeave={leave}>
    <div className="pe-fabric-visual">
      <img className="pe-fabric-original" ref={image} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} />
      <div className="pe-fabric-panels" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => <div key={i} ref={node => { panels.current[i] = node; }}><img src={src} alt="" /></div>)}
      </div>
      <div className="pe-fabric-canvas" ref={canvasHost} aria-hidden="true" />
    </div>
  </figure>;
});

export default ProductFabricImage;
