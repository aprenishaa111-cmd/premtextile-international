import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import './csr-initiatives.css';

const photo = name => '/prem-editorial/' + name;

export default function CsrInitiatives({ items }) {
  const root = useRef(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const el = root.current;
    const panels = [...el.querySelectorAll('.ci-panel')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.matchMedia('(max-width: 700px)').matches;
    const tweens = [];
    panels.forEach((panel, index) => {
      const copy = panel.querySelector('.ci-panel__copy');
      gsap.killTweensOf([panel, copy]);
      tweens.push(gsap.to(panel, {
        ...(mobile ? { height: index === active ? 320 : 76 } : { flexGrow: index === active ? 4 : 1 }),
        duration: reduced ? 0 : .7, ease: 'power3.inOut', overwrite: true
      }));
      tweens.push(gsap.to(copy, {
        clipPath: index === active ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)',
        maxHeight: index === active ? 260 : 0,
        y: index === active ? 0 : 12,
        duration: reduced ? 0 : .7, ease: 'power3.inOut', overwrite: true
      }));
    });
    return () => tweens.forEach(tween => tween.kill());
  }, [active]);

  useLayoutEffect(() => {
    const el = root.current;
    const resize = () => {
      el.querySelectorAll('.ci-panel').forEach(panel => {
        gsap.killTweensOf(panel);
        gsap.set(panel, { clearProps: 'height,flexGrow' });
      });
    };
    const media = window.matchMedia('(max-width: 700px)');
    media.addEventListener('change', resize);
    return () => {
      media.removeEventListener('change', resize);
      gsap.killTweensOf(el.querySelectorAll('.ci-panel, .ci-panel__copy'));
    };
  }, []);

  return <section ref={root} className="csr-community ci-showcase" data-header-theme="light">
    <div className="ec-wrap">
      <h2>Community Support Initiatives</h2>
      <div className="ci-panels">
        {items.map((item, i) => <article key={item.title} className={'ci-panel' + (active === i ? ' is-active' : '')}>
          <img src={photo(item.image)} alt={item.alt} loading="lazy" />
          <div className="ci-panel__text">
            <h3>{item.title}</h3>
            <div className="ci-panel__copy" aria-hidden={active !== i}><p>{item.text}</p></div>
          </div>
          <button type="button" className="ci-panel__control" aria-label={item.title}
            aria-pressed={active === i}
            onPointerEnter={e => { if (e.pointerType === 'mouse') setActive(i); }}
            onFocus={() => setActive(i)} onClick={() => setActive(i)}
            onKeyDown={e => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                e.preventDefault();
                const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
                elFocus(root.current, next);
              }
            }} />
        </article>)}
      </div>
    </div>
  </section>;
}

function elFocus(root, index) {
  root.querySelectorAll('.ci-panel__control')[index]?.focus();
}
