import { useEffect, useRef, useState } from 'react';

const VERTEX = `
attribute vec2 aPosition;
attribute vec2 aUv;
uniform vec2 uPointer;
uniform float uTime;
varying vec2 vUv;
void main() {
  vUv = aUv;
  vec2 point = aPosition * 1.04;
  float cloth = sin((aUv.y * 7.0) + (uTime * 0.46)) * 0.007;
  cloth += cos((aUv.x * 4.0) - (uTime * 0.31)) * 0.004;
  point.x += cloth + uPointer.x * 0.025;
  point.y += cloth * 0.34 + uPointer.y * 0.025;
  gl_Position = vec4(point, 0.0, 1.0);
}`;

const FRAGMENT = `
precision mediump float;
uniform sampler2D uImage;
varying vec2 vUv;
void main() { gl_FragColor = texture2D(uImage, vUv); }`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Shader unavailable');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || 'Shader compilation failed';
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function buildMesh(gl, width = 48, height = 32) {
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let y = 0; y <= height; y += 1) {
    for (let x = 0; x <= width; x += 1) {
      const u = x / width;
      const v = y / height;
      positions.push(u * 2 - 1, v * 2 - 1);
      uvs.push(u, v);
    }
  }
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const a = y * (width + 1) + x;
      const b = a + width + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const makeBuffer = (target, data) => {
    const buffer = gl.createBuffer();
    if (!buffer) throw new Error('Buffer unavailable');
    gl.bindBuffer(target, buffer);
    gl.bufferData(target, new Float32Array(data), gl.STATIC_DRAW);
    return buffer;
  };
  return {
    position: makeBuffer(gl.ARRAY_BUFFER, positions),
    uv: makeBuffer(gl.ARRAY_BUFFER, uvs),
    indices: (() => {
      const buffer = gl.createBuffer();
      if (!buffer) throw new Error('Index buffer unavailable');
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
      return buffer;
    })(),
    count: indices.length,
  };
}

export default function HeroScene({ src, alt, width, height }) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!host || !canvas || !image) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let gl;
    let program;
    let texture;
    let mesh;
    let raf = 0;
    let active = false;
    let pointerX = 0;
    let pointerY = 0;
    let currentX = 0;
    let currentY = 0;
    let startedAt = 0;
    let cleaned = false;
    let hasRendered = false;
    const imageError = () => setWebglReady(false);

    try {
      gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' })
        || canvas.getContext('experimental-webgl');
      if (!gl) return undefined;

      const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
      const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
      program = gl.createProgram();
      if (!program) throw new Error('Program unavailable');
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Program link failed');

      mesh = buildMesh(gl);
      const positionLocation = gl.getAttribLocation(program, 'aPosition');
      const uvLocation = gl.getAttribLocation(program, 'aUv');
      const pointerLocation = gl.getUniformLocation(program, 'uPointer');
      const timeLocation = gl.getUniformLocation(program, 'uTime');
      const imageLocation = gl.getUniformLocation(program, 'uImage');
      texture = gl.createTexture();
      if (!texture) throw new Error('Texture unavailable');
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.useProgram(program);
      gl.uniform1i(imageLocation, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indices);
      gl.clearColor(0, 0, 0, 0);

      const uploadImage = () => {
        if (cleaned || !image.complete || !image.naturalWidth) return;
        try {
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
          const viewportAspect = host.clientWidth / Math.max(1, host.clientHeight);
          const imageAspect = image.naturalWidth / image.naturalHeight;
          let cropU = 1;
          let cropV = 1;
          let offsetU = 0;
          let offsetV = 0;
          if (imageAspect > viewportAspect) {
            cropU = viewportAspect / imageAspect;
            offsetU = (1 - cropU) / 2;
          } else {
            cropV = imageAspect / viewportAspect;
            offsetV = (1 - cropV) / 2;
          }
          const values = [];
          for (let y = 0; y <= 32; y += 1) {
            for (let x = 0; x <= 48; x += 1) values.push(offsetU + (x / 48) * cropU, offsetV + (y / 32) * cropV);
          }
          gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uv);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
          start();
        } catch {
          setWebglReady(false);
        }
      };

      const resize = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(host.clientWidth * ratio));
        const h = Math.max(1, Math.round(host.clientHeight * ratio));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        gl.viewport(0, 0, w, h);
        uploadImage();
      };

      const render = (now) => {
        raf = 0;
        if (cleaned || !active || document.visibilityState === 'hidden') return;
        if (!startedAt) startedAt = now;
        currentX += (pointerX - currentX) * .075;
        currentY += (pointerY - currentY) * .075;
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.uniform2f(pointerLocation, currentX, currentY);
        gl.uniform1f(timeLocation, (now - startedAt) / 1000);
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.position);
        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uv);
        gl.enableVertexAttribArray(uvLocation);
        gl.vertexAttribPointer(uvLocation, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indices);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
        if (!hasRendered) {
          hasRendered = true;
          setWebglReady(true);
        }
        raf = window.requestAnimationFrame(render);
      };

      function start() {
        if (!raf && active && document.visibilityState !== 'hidden') raf = window.requestAnimationFrame(render);
      }

      const observer = new IntersectionObserver(([entry]) => {
        active = entry.isIntersecting;
        if (active) { resize(); start(); }
        else if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      }, { rootMargin: '100px' });
      const pointerMove = (event) => {
        const rect = host.getBoundingClientRect();
        pointerX = ((event.clientX - rect.left) / rect.width - .5) * 2;
        pointerY = (.5 - (event.clientY - rect.top) / rect.height) * 2;
      };
      const pointerLeave = () => { pointerX = 0; pointerY = 0; };
      const visibility = () => {
        if (document.visibilityState === 'hidden' && raf) { window.cancelAnimationFrame(raf); raf = 0; }
        else if (document.visibilityState === 'visible') start();
      };
      const contextLost = (event) => {
        event.preventDefault();
        active = false;
        setWebglReady(false);
        if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      };

      observer.observe(host);
      host.addEventListener('pointermove', pointerMove, { passive: true });
      host.addEventListener('pointerleave', pointerLeave, { passive: true });
      canvas.addEventListener('webglcontextlost', contextLost, false);
      document.addEventListener('visibilitychange', visibility);
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      image.addEventListener('load', resize);
      image.addEventListener('error', imageError, { once: true });
      if (image.complete && image.naturalWidth) resize();

      return () => {
        cleaned = true;
        observer.disconnect();
        resizeObserver.disconnect();
        host.removeEventListener('pointermove', pointerMove);
        host.removeEventListener('pointerleave', pointerLeave);
        canvas.removeEventListener('webglcontextlost', contextLost);
        document.removeEventListener('visibilitychange', visibility);
        image.removeEventListener('load', resize);
        image.removeEventListener('error', imageError);
        if (raf) window.cancelAnimationFrame(raf);
        if (texture) gl.deleteTexture(texture);
        if (mesh) {
          gl.deleteBuffer(mesh.position);
          gl.deleteBuffer(mesh.uv);
          gl.deleteBuffer(mesh.indices);
        }
        if (program) gl.deleteProgram(program);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      };
    } catch {
      setWebglReady(false);
      return undefined;
    }
  }, [src]);

  return (
    <div className={`hero-scene${webglReady ? ' hero-scene--webgl' : ''}`} ref={hostRef}>
      <img ref={imageRef} src={src} alt={alt} width={width} height={height} fetchPriority="high" decoding="async" />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
