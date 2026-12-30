import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import GlobalReach from './GlobalReach.jsx';
import WeavingReveal from './WeavingReveal.jsx';
import AboutEditorial from './AboutEditorial.jsx';
import './home-about.css';

gsap.registerPlugin(ScrollTrigger);

export default function HomeAbout({ aboutRoute = false }) {
  const root = useRef(null);

  useLayoutEffect(() => {
    const section = root.current;
    let mounted = true;
    const refresh = () => { if (mounted) ScrollTrigger.refresh(); };
    document.fonts?.ready.then(refresh);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const layout = section.querySelector('.home-story__layout');
        const copy = section.querySelector('.home-story__right');
        const text = gsap.timeline(aboutRoute ? {} : { scrollTrigger: {
          trigger: layout, start: 'top 95%', once: true
        } });
        text.fromTo(section.querySelectorAll('.home-story__line > span'), { yPercent: 110 }, {
          yPercent: 0, stagger: .12, duration: 1, ease: 'power3.out'
        }, 0)
          .fromTo(section.querySelectorAll('.home-story__support-mask > span'), { x: -12, clipPath: 'inset(0 100% 0 0)' }, {
            x: 0, clipPath: 'inset(0 0% 0 0)', stagger: .08, ease: 'power3.out', duration: .7
          }, aboutRoute ? .2 : 0)
          .fromTo(section.querySelectorAll('.home-story__copy p'), { y: 14, clipPath: 'inset(0 0 100% 0)' }, {
            y: 0, clipPath: 'inset(0 0 0% 0)', stagger: .1, ease: 'power3.out', duration: .7
          }, .15);
        const markets = section.querySelector('.home-story__markets');
        gsap.fromTo(markets, { backgroundColor: '#F5F1E8' }, {
          backgroundColor: '#E5DDCF', ease: 'none',
          scrollTrigger: { trigger: markets, start: 'top 100%', end: 'top 40%', scrub: .8, invalidateOnRefresh: true }
        });
        if (!aboutRoute) return;
        const divider = section.querySelector('.home-story__end-rule');
        const footer = section.closest('.site')?.querySelector('.prem-stair-footer');
        if (!divider || !footer) return;
        gsap.fromTo(divider, { scaleX: 0 }, {
          scaleX: 1, transformOrigin: 'left', duration: .9, ease: 'power3.inOut',
          scrollTrigger: { trigger: divider, start: 'top 95%', once: true }
        });
        gsap.fromTo(footer.querySelector('.psf-upper'), { clipPath: 'inset(12% 0 0 0)' }, {
          clipPath: 'inset(0% 0 0 0)', ease: 'none',
          scrollTrigger: { trigger: footer, start: 'top 98%', end: 'top 72%', scrub: .8 }
        });
        gsap.fromTo(footer.querySelectorAll('.psf-invitation h2, .psf-nav li'), { y: 12, clipPath: 'inset(0 0 100% 0)' }, {
          y: 0, clipPath: 'inset(0 0 0% 0)', stagger: .035, ease: 'power3.out',
          scrollTrigger: { trigger: footer, start: 'top 94%', end: 'top 58%', scrub: .8 }
        });
      }, section);
      return () => ctx.revert();
    });
    return () => { mounted = false; media.revert(); };
  }, [aboutRoute]);

  return <section ref={root} id="about" className={'about home-story' + (aboutRoute ? ' home-story--route' : '')}
    data-header-theme="light" aria-labelledby="home-story-title">
    <div className="home-story__manufacturing">
      <div className="container home-story__layout">
        <h2 id="home-story-title" className="home-story__title">
          <span className="sr-only">India’s Premier Home Textile Manufacturer</span>
          <span className="home-story__line" aria-hidden="true"><span>India’s Premier Home</span></span>
          <span className="home-story__line home-story__line--accent" aria-hidden="true"><span>Textile Manufacturer</span></span>
        </h2>
        <div className="home-story__right">
          <p className="home-story__question home-story__support-mask"><span>Demand Excellence?</span></p>
          <h3 className="home-story__answer home-story__support-mask"><span>Choose Prem Textiles.</span></h3>
          <div className="home-story__copy">
            <p>Prem Textiles International is part of the Prem Group of Companies, a reputed name in home
              furnishings since 1977. The company was founded by Mr. V. Veerappan and operates with the support
              of an experienced and professional management team. It has a strong reputation for delivering
              high-quality textile products while maintaining ethical and sustainable practices.</p>
            <p>With decades of industry expertise, we at Prem Textiles International are proud to be part of the
              Prem Group of Companies. Based in Karur, India—the heart of home textiles—we serve clients across the
              America, Europe, Australia, Japan, and more. Our success lies in our commitment to quality, skilled
              craftsmanship, modern technology, and timely delivery.</p>
            {!aboutRoute && <p><span className="home-story__blend-label">Our diverse fabric blends</span>
              Prem Textiles International specializes in various fabric blends to meet diverse customer
              preferences and needs.</p>}
          </div>
        </div>
        <WeavingReveal loadReveal={aboutRoute} />
      </div>
    </div>
    {aboutRoute && <AboutEditorial />}
    <div className="home-story__markets">
      <div className="container">
        <GlobalReach />
        {aboutRoute && <div className="home-story__end-rule" aria-hidden="true" />}
      </div>
    </div>
  </section>;
}
