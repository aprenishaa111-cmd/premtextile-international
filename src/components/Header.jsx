import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { NAV_ITEMS, PRODUCTS } from '../data/site.js';
import { logoAssetFor } from '../utils/logoTheme.js';
import { routePath } from '../data/routes.js';
import { ButtonLabel } from './ActionButton.jsx';

export default function Header({ theme, activeSection, onNavigate, introComplete = true }) {
  const [open, setOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const root = useRef(null);
  const toggle = useRef(null);
  const panel = useRef(null);
  const timeline = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const lines = root.current.querySelectorAll('.menu-toggle__mark i');
        const links = panel.current.querySelectorAll('.floating-menu__mask > span');
        gsap.set(panel.current, { visibility: 'hidden', clipPath: 'inset(0 0 100% 0)', scale: .96, transformOrigin: 'top right' });
        timeline.current = gsap.timeline({ paused: true })
          .to(lines[0], { y: 7, rotation: 45, duration: .4, ease: 'power3.inOut' }, .08)
          .to(lines[1], { opacity: 0, duration: .15 }, .08)
          .to(lines[2], { y: -7, rotation: -45, duration: .4, ease: 'power3.inOut' }, .08)
          .to(panel.current, { clipPath: 'inset(0 0 0% 0)', scale: 1, duration: .6, ease: 'power3.inOut' }, 0)
          .fromTo(links, { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: .06, duration: .4, ease: 'power3.out' }, .16);
      }, root);
      return () => { timeline.current = null; ctx.revert(); };
    });
    return () => mm.revert();
  }, []);

  useLayoutEffect(() => {
    const animation = timeline.current;
    if (!animation) return;
    animation.eventCallback('onReverseComplete', () => {
      if (panel.current) gsap.set(panel.current, { visibility: 'hidden' });
    });
    if (open) {
      gsap.set(panel.current, { visibility: 'visible' });
      animation.timeScale(1).play();
    } else animation.timeScale(1.7).reverse();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const outside = event => {
      if (!root.current?.contains(event.target)) { setOpen(false); setProductsOpen(false); }
    };
    const key = event => {
      if (event.key === 'Escape') {
        if (productsOpen) {
          setProductsOpen(false);
          root.current?.querySelector('.floating-menu__products-toggle')?.focus();
        } else { setOpen(false); toggle.current?.focus(); }
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', key); };
  }, [open, productsOpen]);

  const go = (event, id) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setOpen(false);
    setProductsOpen(false);
    onNavigate(id);
  };
  const label = text => <span className="floating-menu__mask"><span><span className="floating-menu__text"><span>{text}</span></span></span></span>;

  return <header ref={root} className="site-header" data-theme={theme}>
    <a className="site-header__brand nav_logo" href="/" aria-label="Prem Textiles International — home" onClick={event => go(event, 'home')}>
      <img className={'site-header__brand-img nav_logo-img' + (introComplete ? ' is-ready' : '')}
        src={logoAssetFor(theme)} alt="Prem Textiles International" width="832" height="296" />
    </a>
    <div className={'floating-nav' + (open ? ' is-open' : '')}>
      <button ref={toggle} type="button" className="menu-toggle" aria-expanded={open} aria-controls="primary-navigation"
        aria-label={open ? 'Close' : 'Menu'}
        onClick={() => { setOpen(value => !value); if (open) setProductsOpen(false); }}>
        <span className="menu-toggle__label" aria-hidden="true">
          <span><span>Menu</span><span>Close</span></span>
        </span>
        <span className="menu-toggle__mark" aria-hidden="true"><i /><i /><i /></span>
      </button>
      <nav ref={panel} id="primary-navigation" className="floating-menu" aria-label="Primary"
        inert={!open} aria-hidden={!open}>
        <ul>
          {NAV_ITEMS.map(item => <li key={item.id} className="floating-menu__entry">
            {item.id === 'products' ? <>
              <button type="button" className={'floating-menu__products-toggle' + (activeSection === 'products' ? ' is-active' : '')}
                aria-expanded={productsOpen} aria-controls="product-navigation" onClick={() => setProductsOpen(value => !value)}>
                {label(item.label)}
                <svg className="floating-menu__chevron" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="m5 9 7 7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <div className={'floating-menu__sub' + (productsOpen ? ' is-open' : '')} inert={!productsOpen} id="product-navigation">
                <ul>
                  <li><a href="/products" onClick={event => go(event, 'products')}>All Products</a></li>
                  {PRODUCTS.map(product => <li key={product.id}><a href={'/products/' + product.id}
                    aria-current={window.location.pathname === '/products/' + product.id ? 'page' : undefined}
                    onClick={event => go(event, 'products/' + product.id)}>{product.name}</a></li>)}
                </ul>
              </div>
            </> : <a href={routePath(item.id)} className={activeSection === item.id ? 'is-active' : ''}
              aria-current={activeSection === item.id ? 'page' : undefined} onClick={event => go(event, item.id)}>
              {label(item.id === 'contact' ? 'Contact Us' : item.label)}
            </a>}
          </li>)}
        </ul>
      </nav>
    </div>
    <a className="btn site-header__contact nav_cta" href="/contact" aria-label="Contact Us"
      aria-current={activeSection === 'contact' ? 'page' : undefined} onClick={event => go(event, 'contact')}>
      <ButtonLabel>Contact Us</ButtonLabel>
    </a>
  </header>;
}
