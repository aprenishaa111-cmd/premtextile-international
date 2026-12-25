import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NAV_ITEMS, PRODUCTS } from '../data/site.js';
import { logoAssetFor } from '../utils/logoTheme.js';
import { routePath } from '../data/routes.js';

function LetterRun({ text }) {
  return <span className="letter-roll" aria-hidden="true">{Array.from(text).map((letter, index) => (
    <span className="letter-roll__cell" key={index} style={{ '--letter-index': index }}>
      <span className="letter-roll__track"><span>{letter}</span><span>{letter}</span></span>
    </span>
  ))}</span>;
}

export default function Header({ theme, activeSection, onNavigate, introComplete = true }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const headerRef = useRef(null);
  const productButton = useRef(null);
  const menuButton = useRef(null);
  const closeTimer = useRef(0);
  const productPinned = useRef(false);
  const navList = useRef(null);
  const dropdown = useRef(null);
  const contactRef = useRef(null);

  const moveIndicator = (item) => {
    const list = navList.current;
    if (!list) return;
    const target = item || list.querySelector('.nav-pill__link.is-active');
    list.style.setProperty('--indicator-opacity', target ? '1' : '0');
    if (!target) return;
    list.style.setProperty('--indicator-x', `${target.getBoundingClientRect().left - list.getBoundingClientRect().left}px`);
    list.style.setProperty('--indicator-width', `${target.offsetWidth}px`);
  };

  const moveDropdown = (item) => {
    const menu = dropdown.current;
    if (!menu) return;
    const target = item || menu.querySelector('[aria-current="page"]');
    menu.style.setProperty('--menu-highlight-opacity', target ? '1' : '0');
    if (!target) return;
    menu.style.setProperty('--menu-y', `${target.getBoundingClientRect().top - menu.getBoundingClientRect().top}px`);
    menu.style.setProperty('--menu-height', `${target.offsetHeight}px`);
  };

  useLayoutEffect(() => {
    if (productsOpen) moveDropdown(null);
  }, [productsOpen]);

  useLayoutEffect(() => {
    const list = navList.current;
    if (!list) return undefined;
    const measure = () => {
      const active = list.querySelector('.nav-pill__link.is-active');
      if (!active) { list.style.setProperty('--indicator-opacity', '0'); return; }
      list.style.setProperty('--indicator-x', `${active.getBoundingClientRect().left - list.getBoundingClientRect().left}px`);
      list.style.setProperty('--indicator-width', `${active.offsetWidth}px`);
      list.style.setProperty('--indicator-opacity', '1');
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [activeSection, scrolled, menuOpen]);

  const magnet = (event) => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    const rect = contactRef.current.getBoundingClientRect();
    contactRef.current.style.setProperty('--magnet-x', `${(event.clientX - rect.left - rect.width / 2) * .12}px`);
    contactRef.current.style.setProperty('--magnet-y', `${(event.clientY - rect.top - rect.height / 2) * .2}px`);
  };
  const release = () => {
    contactRef.current?.style.removeProperty('--magnet-x');
    contactRef.current?.style.removeProperty('--magnet-y');
  };

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 36);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const outside = (event) => {
      if (!headerRef.current?.contains(event.target)) {
        setMenuOpen(false);
        setProductsOpen(false);
        productPinned.current = false;
      }
    };
    const key = (event) => {
      if (event.key !== 'Escape') return;
      if (productsOpen) { productPinned.current = false; setProductsOpen(false); productButton.current?.focus(); }
      else if (menuOpen) { setMenuOpen(false); menuButton.current?.focus(); }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', key);
    };
  }, [menuOpen, productsOpen]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const go = (event, id) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setMenuOpen(false);
    setProductsOpen(false);
    productPinned.current = false;
    onNavigate(id);
  };
  const enterProducts = () => {
    window.clearTimeout(closeTimer.current);
    if (window.matchMedia('(hover: hover) and (min-width: 1101px)').matches) setProductsOpen(true);
  };
  const leaveProducts = () => {
    if (window.matchMedia('(hover: hover) and (min-width: 1101px)').matches) {
      if (!productPinned.current) closeTimer.current = window.setTimeout(() => setProductsOpen(false), 150);
    }
  };

  return (
    <header ref={headerRef} className={`site-header${scrolled ? ' is-scrolled' : ''}`} data-theme={theme}>
      <a className="site-header__brand nav_logo" href="/" aria-label="Prem Textiles International — home" onClick={(event) => go(event, 'home')}>
        <img className={`site-header__brand-img nav_logo-img${introComplete ? ' is-ready' : ''}`} src={logoAssetFor(theme)} alt="Prem Textiles International" width="832" height="296" />
      </a>
      <button ref={menuButton} className={`menu-toggle${menuOpen ? ' is-open' : ''}`} type="button"
        aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => { setMenuOpen(!menuOpen); setProductsOpen(false); }}>
        <span className="menu-toggle__mark" aria-hidden="true"><i /><i /></span>
        {menuOpen ? 'Close' : 'Menu'}
      </button>
      <nav className={`site-nav${menuOpen ? ' is-open' : ''}`} id="primary-navigation" aria-label="Primary">
        <ul className="nav-pill nav_links" ref={navList}
          onMouseLeave={() => moveIndicator(null)}
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) moveIndicator(null); }}
          onMouseOver={(event) => { const link = event.target.closest('.nav-pill__link'); if (link) moveIndicator(link); }}
          onFocus={(event) => { const link = event.target.closest('.nav-pill__link'); if (link) moveIndicator(link); }}>
          {NAV_ITEMS.filter((item) => item.id !== 'contact').map((item) => (
            <li className="nav-pill__item" key={item.id}
              onMouseEnter={item.id === 'products' ? enterProducts : undefined}
              onMouseLeave={item.id === 'products' ? leaveProducts : undefined}
              onBlur={item.id === 'products' ? (event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) { productPinned.current = false; setProductsOpen(false); }
              } : undefined}>
              {item.id === 'products' ? <>
                <button ref={productButton} type="button" className={`nav-pill__link${activeSection === 'products' ? ' is-active' : ''}`}
                  aria-label="Products menu" aria-expanded={productsOpen} aria-controls="product-navigation"
                  onClick={() => {
                    productPinned.current = !productPinned.current;
                    setProductsOpen(productPinned.current);
                  }}>
                  <LetterRun text="Products" /><svg className="nav-chevron" aria-hidden="true" viewBox="0 0 12 8"><path d="m1 1 5 5 5-5" /></svg>
                </button>
                <ul ref={dropdown} className={`product-nav${productsOpen ? ' is-open' : ''}`} id="product-navigation"
                  inert={!productsOpen} aria-hidden={!productsOpen}
                  onMouseLeave={() => moveDropdown(null)}
                  onMouseOver={(event) => { const link = event.target.closest('a'); if (link) moveDropdown(link); }}
                  onFocus={(event) => { const link = event.target.closest('a'); if (link) moveDropdown(link); }}>
                  <li><a href="/products" aria-label="All Products" aria-current={window.location.pathname === '/products' ? 'page' : undefined}
                    onClick={(event) => go(event, 'products')}><LetterRun text="All Products" /></a></li>
                  {PRODUCTS.map((product) => <li key={product.id}>
                    <a href={`/products/${product.id}`} aria-label={product.name}
                      aria-current={window.location.pathname === `/products/${product.id}` ? 'page' : undefined}
                      onClick={(event) => go(event, `products/${product.id}`)}><LetterRun text={product.name} /></a>
                  </li>)}
                </ul>
              </> : <a href={routePath(item.id)} className={`nav-pill__link${activeSection === item.id ? ' is-active' : ''}`}
                aria-current={activeSection === item.id ? 'page' : undefined} aria-label={item.label}
                onClick={(event) => go(event, item.id)}><LetterRun text={item.label} /></a>}
            </li>
          ))}
        </ul>
      </nav>
      <a ref={contactRef} className={`site-header__contact nav_cta${activeSection === 'contact' ? ' is-active' : ''}`} href="/contact"
        aria-label="Contact Us" onPointerMove={magnet} onPointerLeave={release} onBlur={release}
        aria-current={activeSection === 'contact' ? 'page' : undefined} onClick={(event) => go(event, 'contact')}>
        <LetterRun text="Contact Us" />
        <svg className="contact-arrow" aria-hidden="true" viewBox="0 0 16 16"><path d="M3 13 13 3M5 3h8v8" /></svg>
      </a>
    </header>
  );
}
