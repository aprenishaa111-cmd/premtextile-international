import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ProductDepthType from './ProductDepthType.jsx';
import ProductDepthImage from './ProductDepthImage.jsx';
import '../styles/product-detail.css';

gsap.registerPlugin(ScrollTrigger);

export default function ProductDetail({ product, products, onEnquire }) {
  const root = useRef(null), copy = useRef(null);
  const [selected, setSelected] = useState(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.pd-description', { clipPath: 'inset(0 100% 0 0)' }, {
        clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'power3.out', delay: .15
      });
      gsap.fromTo('.pd-types li', { x: -12 }, { x: 0, duration: .8, stagger: .06, ease: 'power3.out',
        scrollTrigger: { trigger: '.pd-types', start: 'top 90%', once: true } });
      gsap.fromTo('.pd-related li', { y: 18, opacity: .7 }, {
        y: 0, opacity: 1, duration: .8, stagger: .06, ease: 'power3.out',
        scrollTrigger: { trigger: '.pd-related', start: 'top 90%', once: true }
      });
    }, el);
    const x = gsap.quickTo(copy.current, 'x', { duration: .5, ease: 'power2.out' });
    const y = gsap.quickTo(copy.current, 'y', { duration: .5, ease: 'power2.out' });
    const move = e => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      x(((e.clientX - r.left) / r.width - .5) * 5);
      y(((e.clientY - r.top) / r.height - .5) * 4);
    };
    const leave = () => { x(0); y(0); };
    const hero = el.querySelector('.pd-hero');
    hero.addEventListener('pointermove', move); hero.addEventListener('pointerleave', leave);
    return () => {
      hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave);
      x.tween.kill(); y.tween.kill(); ctx.revert();
    };
  }, []);
  return <article className="product-detail" ref={root} data-header-theme="light">
    <section className="pd-hero">
      <div className="pd-copy" ref={copy}>
        <h1><ProductDepthType>{product.name}</ProductDepthType></h1>
        <p className="pd-description">{product.description}</p>
        <div className="pd-actions">
          <button className="pd-enquire" type="button" onClick={() => onEnquire(selected ? `${product.name} — ${selected}` : product.name)}>
            <span>Enquire about {product.name}</span><span className="pd-arrow" aria-hidden="true">↗</span>
          </button>
          <a className="pd-all" href="/products"><span>All Products</span> <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <ProductDepthImage src={'/' + product.src} alt={product.alt} />
    </section>
    <section className="pd-types">
      <h2>{product.meta}</h2>
      <ul>{product.items.map(item => <li key={item}>
        <button type="button" aria-pressed={selected === item} onClick={() => setSelected(selected === item ? null : item)}>{item}</button>
      </li>)}</ul>
    </section>
    <section className="pd-related">
      <h2>Related Collections</h2>
      <ul>{products.filter(p => p.id !== product.id).map(p => <li key={p.id}>
        <a href={'/products/' + p.id}><img src={'/' + p.src} alt={p.alt} loading="lazy" /><span>{p.name}</span></a>
      </li>)}</ul>
    </section>
  </article>;
}
