import { useCallback, useEffect, useRef, useState } from 'react';
import { COMPANY, NAV_ITEMS } from '../data/site.js';
import { lockBodyScroll, unlockBodyScroll } from '../utils/scrollLock.js';

function RollLabel({ text }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="roll" aria-hidden="true">
        {Array.from(text).map((char, index) => (
          <span className="roll__char" style={{ '--i': index }} key={index}>
            <span className="roll__face">{char}</span>
            <span className="roll__face roll__face--bottom">{char}</span>
          </span>
        ))}
      </span>
    </>
  );
}

export default function Header({ theme, activeSection, introActive, brandRef, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const brandLinkRef = useRef(null);
  const toggleRef = useRef(null);
  const drawerRef = useRef(null);

  const closeMenu = useCallback((restoreFocus = false) => {
    setMenuOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => toggleRef.current?.focus());
    }
  }, []);

  // The drawer only exists for the <= 600px layout.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 601px)');
    const onChange = (event) => {
      if (event.matches) setMenuOpen(false);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // Scroll lock + keyboard behaviour while the drawer is open.
  useEffect(() => {
    if (!menuOpen) return undefined;

    lockBodyScroll();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
        return;
      }
      if (event.key !== 'Tab') return;

      const drawer = drawerRef.current;
      const drawerFocusables = drawer
        ? Array.from(drawer.querySelectorAll('a[href], button:not([disabled])'))
        : [];
      const focusables = [brandLinkRef.current, toggleRef.current, ...drawerFocusables].filter(
        (element) => element && element.getClientRects().length > 0,
      );

      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const current = document.activeElement;

      if (event.shiftKey) {
        if (current === first || !focusables.includes(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last || !focusables.includes(current)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      unlockBodyScroll();
    };
  }, [menuOpen, closeMenu]);

  const handleNav = (event, id) => {
    event.preventDefault();
    if (menuOpen) setMenuOpen(false);
    onNavigate(id);
  };

  const themeAttr = menuOpen ? 'dark' : theme;

  return (
    <>
      <header
        className={`site-header${introActive ? ' is-intro-active' : ''}`}
        data-theme={themeAttr}
      >
        <a
          ref={brandLinkRef}
          className="site-header__brand"
          href="#home"
          aria-label="Prem Textiles International — home"
          onClick={(event) => handleNav(event, 'home')}
        >
          <img
            ref={brandRef}
            className="site-header__brand-img"
            src="/prem_logo_white_transparent.png"
            alt="Prem Textiles International"
            width="832"
            height="296"
          />
        </a>

        <nav className="site-nav" aria-label="Primary">
          <ul className="nav-pill glass-pill">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li className="nav-pill__item" key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`nav-pill__link${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => handleNav(event, item.id)}
                  >
                    <RollLabel text={item.label} />
                  </a>
                </li>
              );
            })}
          </ul>

          <button
            ref={toggleRef}
            type="button"
            className="nav-toggle glass-pill"
            aria-expanded={menuOpen}
            aria-controls="mobile-drawer"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="nav-toggle__label">{menuOpen ? 'Close' : 'Menu'}</span>
            <span className="nav-toggle__glyph" aria-hidden="true" />
          </button>
        </nav>
      </header>

      <div
        className={`menu-scrim${menuOpen ? ' is-open' : ''}`}
        aria-hidden="true"
        onClick={() => closeMenu(true)}
      />

      <div
        ref={drawerRef}
        id="mobile-drawer"
        className={`mobile-drawer${menuOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal={menuOpen ? 'true' : undefined}
        aria-label="Site menu"
        aria-hidden={menuOpen ? undefined : true}
        inert={menuOpen ? undefined : true}
      >
        <p className="drawer__eyebrow">Navigation</p>
        <ul className="drawer__list">
          {NAV_ITEMS.map((item, index) => {
            const isActive = activeSection === item.id;
            return (
              <li className="drawer__item" style={{ '--i': index }} key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`drawer__link${isActive ? ' is-active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(event) => handleNav(event, item.id)}
                >
                  <span className="drawer__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="drawer__label">{item.label}</span>
                  <span className="drawer__arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="drawer__foot">
          <p className="drawer__eyebrow">Enquiries</p>
          <a className="drawer__contact" href={`mailto:${COMPANY.email}`}>
            {COMPANY.email}
          </a>
          <a className="drawer__contact drawer__contact--phone" href="tel:+914324231986">
            +91 4324 231986
          </a>
          <p className="drawer__copy">
            Mfrs. &amp; Exporters of Home Furnishings · Since 1977
          </p>
        </div>
      </div>
    </>
  );
}
