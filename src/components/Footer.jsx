import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY, PRODUCTS } from '../data/site.js';
import { routePath } from '../data/routes.js';
import { logoAssetFor } from '../utils/logoTheme.js';

gsap.registerPlugin(ScrollTrigger);

function RollingLinkText({ children }) {
  return <span className="footer-roll" aria-hidden="true"><span>{children}</span><span>{children}</span></span>;
}

function Arrow({ up = false }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={up ? 'footer-arrow footer-arrow--up' : 'footer-arrow'}>
    {up ? <path d="M12 20V4m-7 7 7-7 7 7" /> : <path d="M5 19 19 5M7 5h12v12" />}
  </svg>;
}

function magnet(event) {
  if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--footer-mx', `${(event.clientX - rect.left - rect.width / 2) * .12}px`);
  el.style.setProperty('--footer-my', `${(event.clientY - rect.top - rect.height / 2) * .16}px`);
}

function release(event) {
  event.currentTarget.style.removeProperty('--footer-mx');
  event.currentTarget.style.removeProperty('--footer-my');
}

function useFooterMotion(root, wave, mask) {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const element = root.current;
      const pointer = { x: .5, strength: 0, progress: 0 };
      let removeListeners;
      const draw = () => {
        const { x, strength, progress } = pointer;
        wave.current?.querySelectorAll('path').forEach((path, row) => {
          const points = [];
          for (let i = 0; i <= 100; i++) {
            const u = i / 100;
            const influence = Math.exp(-Math.pow((u - x) * 5, 2));
            const y = 23 + row * 5 + Math.sin(u * 7 + row * .12 + progress * 2) * 9
              + strength * influence * Math.sin(u * 19 - row * .25) * 10;
            points.push(`${i ? 'L' : 'M'}${(u * 1200).toFixed(1)} ${y.toFixed(1)}`);
          }
          path.setAttribute('d', points.join(' '));
        });
        const bend = .045 * Math.sin(progress * Math.PI + strength * (x - .5));
        mask.current?.setAttribute('d', `M0 .32 C.2 ${.02 + bend} .35 .22 .55 .12 S.83 ${.02 - bend} 1 .1 L1 .88 C.75 1.04 .55 .73 .32 .9 S.08 .96 0 .82 Z`);
      };
      const ctx = gsap.context(() => {
        const moveX = gsap.quickTo(pointer, 'x', { duration: .5, ease: 'power2.out', onUpdate: draw });
        const moveStrength = gsap.quickTo(pointer, 'strength', { duration: .5, ease: 'power2.out', onUpdate: draw });
        const onMove = (event) => {
          const rect = wave.current.getBoundingClientRect();
          moveX(Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)));
          moveStrength(1);
        };
        const onLeave = () => moveStrength(0);
        wave.current.addEventListener('pointermove', onMove);
        wave.current.addEventListener('pointerleave', onLeave);
        const fabric = element.querySelector('.footer-cta__fabric');
        const image = fabric.querySelector('img');
        const moveImageX = gsap.quickTo(image, 'x', { duration: .7, ease: 'power2.out' });
        const moveImageY = gsap.quickTo(image, 'y', { duration: .7, ease: 'power2.out' });
        const fabricMove = (event) => {
          if (!window.matchMedia('(hover: hover)').matches) return;
          const rect = fabric.getBoundingClientRect();
          moveImageX((event.clientX - rect.left - rect.width / 2) * .025);
          moveImageY((event.clientY - rect.top - rect.height / 2) * .035);
        };
        const fabricLeave = () => { moveImageX(0); moveImageY(0); };
        fabric.addEventListener('pointermove', fabricMove);
        fabric.addEventListener('pointerleave', fabricLeave);
        removeListeners = () => {
          wave.current?.removeEventListener('pointermove', onMove);
          wave.current?.removeEventListener('pointerleave', onLeave);
          fabric.removeEventListener('pointermove', fabricMove);
          fabric.removeEventListener('pointerleave', fabricLeave);
        };
        gsap.to(pointer, { progress: 1, ease: 'none', onUpdate: draw,
          scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom bottom', scrub: 1 } });
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: element, start: 'top bottom', end: 'top 38%', scrub: .8 }
        });
        timeline.fromTo('.footer-cta__line > span', { yPercent: 40 }, { yPercent: 0, stagger: .08, duration: .7 })
          .fromTo('.footer-cta__fabric', { opacity: .7 }, { opacity: 1, duration: .8 }, 0)
          .fromTo('.footer__top > *', { y: 16, opacity: .75 }, { y: 0, opacity: 1, stagger: .08, duration: .6 }, .15);
        draw();
      }, element);
      return () => { removeListeners?.(); ctx.revert(); };
    });
    return () => media.revert();
  }, [root, wave, mask]);
}

const FOOTER_LINKS = [
  { label: 'Home', id: 'home' },
  { label: 'About Us', id: 'about' },
  { label: 'Products', id: 'products' },
  { label: 'Infrastructure', id: 'infrastructure' },
  { label: 'Certifications', id: 'certifications' },
  { label: 'Sustainability', id: 'sustainability' },
  { label: 'Clientele', id: 'clientele' },
  { label: 'CSR', id: 'csr' },
  { label: 'Careers', id: 'careers' },
  { label: 'Contact', id: 'contact' },
];

export default function Footer({ onNavigate, onEnquire }) {
  const root = useRef(null);
  const wave = useRef(null);
  const mask = useRef(null);
  useFooterMotion(root, wave, mask);
  const handleLink = (event, id) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate(id);
  };

  return (
    <footer className="site-footer" ref={root} data-header-theme="dark">
      <div className="container">
        <section className="footer-cta" aria-labelledby="footer-cta-title">
          <div className="footer-cta__copy">
            <h2 id="footer-cta-title"><span className="footer-cta__line"><span>Let’s create</span></span>
              <span className="footer-cta__line"><span>something together.</span></span></h2>
            <a className="footer-cta__link" href="/contact" onClick={(event) => handleLink(event, 'contact')}>
              <span className="footer-orb" onPointerMove={magnet} onPointerLeave={release}><Arrow /></span>
              <span>Get in touch</span>
            </a>
          </div>
          <div className="footer-cta__fabric" aria-hidden="true">
            <svg width="0" height="0" className="footer-clip-defs"><defs>
              <clipPath id="footer-fabric-mask" clipPathUnits="objectBoundingBox">
                <path ref={mask} d="M0 .32 C.2 .02 .35 .22 .55 .12 S.83 .02 1 .1 L1 .88 C.75 1.04 .55 .73 .32 .9 S.08 .96 0 .82 Z" />
              </clipPath>
            </defs></svg>
            <img src="/images/cotton-fold.jpg" alt="" loading="lazy" />
          </div>
        </section>
        <div className="footer__top">
          <div className="footer__brand">
            <a
              href="/"
              className="footer__brand-link"
              aria-label="Prem Textiles International — home"
              onClick={(event) => handleLink(event, 'home')}
            >
              <img
                src={logoAssetFor('dark')}
                alt="Prem Textiles International"
                width="832"
                height="296"
                loading="lazy"
              />
            </a>
            <p className="footer__descriptor">Mfrs. &amp; Exporters of Home Furnishings · Since 1977</p>
            <p className="footer__blurb">
              Part of the Prem Group of Companies — a reputed name in home furnishings since 1977. Crafting
              excellence through every thread.
            </p>
          </div>

          <nav className="footer__col footer__step footer__step--one" aria-label="Footer quick links">
            <p className="footer__heading">Explore</p>
            <ul className="footer__links">
              {FOOTER_LINKS.map((link) => (
                <li key={link.id}>
                  <a href={routePath(link.id)} onClick={(event) => handleLink(event, link.id)}>
                    <span className="sr-only">{link.label}</span><RollingLinkText>{link.label}</RollingLinkText>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer__col footer__step footer__step--two" aria-label="Footer collections">
            <p className="footer__heading">Collections</p>
            <ul className="footer__links">
              {PRODUCTS.map((product) => (
                <li key={product.id}>
                  <a
                    href="/contact"
                    onClick={(event) => {
                      event.preventDefault();
                      onEnquire(product.name);
                    }}
                  >
                    <span className="sr-only">{product.name}</span><RollingLinkText>{product.name}</RollingLinkText>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__col footer__reach footer__step footer__step--three">
            <p className="footer__heading">Connect</p>
            <address className="footer__address">
              <p>
                <span className="footer__pin">Head Office (Unit-1)</span>
                #32, Ramakrishnapuram East, Karur – 639 001, India
              </p>
              <p>
                <span className="footer__pin">Unit-2</span>
                B5, C-17 Thalapatty, Manalmedu, Karur (Tk), Karur – 639 003, India
              </p>
              <p>
                <span className="footer__pin">Telephone</span>
                <a href="tel:+914324231986">+91 4324 231986</a> /{' '}
                <a href="tel:+914324232232">+91 4324 232232</a>
              </p>
              <p>
                <span className="footer__pin">Email</span>
                <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              </p>
            </address>
          </div>
        </div>

        <div className="footer__bottom">
          <p>{COMPANY.copyright}</p>
          <p className="footer__sign">{COMPANY.footerDescriptor}</p>
          <button className="footer-orb footer-top" type="button" aria-label="Back to top"
            onPointerMove={magnet} onPointerLeave={release} onBlur={release}
            onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
            <Arrow up />
          </button>
        </div>
      </div>
      <svg className="footer-wave" ref={wave} viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: 9 }, (_, row) => <path key={row}
          d={Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${i * 12} ${23 + row * 5 + Math.sin(i / 100 * 7 + row * .12) * 9}`).join(' ')}
          stroke={row === 4 ? '#a85434' : row % 2 ? '#d8cbb5' : '#f7f4ee'} />)}
      </svg>
    </footer>
  );
}

