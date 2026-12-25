import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import GlobalReach from './GlobalReach.jsx';
import EditorialHeadline from './EditorialHeadline.jsx';
import './about-route.css';


gsap.registerPlugin(ScrollTrigger);





const TITLE_LINES = [
  ["India's", 'Premier'],
  [{ w: 'Home', em: true }, { w: 'Textile', em: true }, { w: 'Manufacturer', em: true }],
];

function AboutTitle() {
  return <h2 id="about-title" className="editorial-heading about__title">
    <span className="sr-only">India's Premier Home Textile Manufacturer</span>
    <span aria-hidden="true" className="headline-visual">
      {TITLE_LINES.map((line, row) => <span className="headline-line" key={row}>
        {line.map((token, index) => {
          const word = typeof token === 'string' ? token : token.w;
          return <span key={word}>{index > 0 ? ' ' : ''}<span className="about-char-word">
            {Array.from(word).map((char, i) => <span className="about-char-mask" key={i}><span className="about-char">{char}</span></span>)}
          </span></span>;
        })}
      </span>)}
    </span>
  </h2>;
}

export default function About() {
  const sectionRef = useRef(null);
  const aboutRoute = /^\/about\/?$/.test(window.location.pathname);
  useLayoutEffect(() => {
    const root = sectionRef.current;
    let mounted = true;
    const refresh = () => { if (mounted) ScrollTrigger.refresh(); };
    if (aboutRoute) document.fonts?.ready.then(refresh);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => { mounted = false; };
    const context = gsap.context(() => {
      const figure = sectionRef.current.querySelector(".about__figure");
      const main = figure.querySelector(".about__figure-main");
      const inset = figure.querySelector(".about__figure-inset");
      gsap.fromTo(main, { xPercent: -14, opacity: .65 }, {
        xPercent: 0, opacity: 1, ease: "none",
        scrollTrigger: { trigger: figure, start: "top 95%", end: "top 38%", scrub: .7 }
      });
      gsap.fromTo(inset, { xPercent: 24, yPercent: 5, opacity: .6 }, {
        xPercent: 0, yPercent: 0, opacity: 1, ease: "none",
        scrollTrigger: { trigger: figure, start: "top 90%", end: "top 32%", scrub: 1 }
      });
      if (aboutRoute) {
        gsap.fromTo(root.querySelectorAll('.about-char'), { yPercent: 110 }, {
          yPercent: 0, duration: .65, stagger: .018, ease: 'power2.out',
          scrollTrigger: { trigger: root.querySelector('.about__title'), start: 'top 88%', once: true }
        });
        // Split the existing subheading lines without changing their accessible name.
        const lines = [...root.querySelectorAll('.reach-heading-line')];
        const originals = lines.map((line) => line.textContent);
        lines.forEach((line) => {
          const words = line.textContent.split(' ');
          line.replaceChildren(...words.flatMap((word, i) => {
            const span = document.createElement('span');
            span.className = 'about-word-mask';
            const inner = document.createElement('span');
            inner.className = 'about-word';
            inner.textContent = word;
            span.append(inner);
            return i ? [document.createTextNode(' '), span] : [span];
          }));
        });
        gsap.fromTo(root.querySelectorAll('.about-word'), { yPercent: 105 }, {
          yPercent: 0, stagger: .07, ease: 'power2.out', duration: .6,
          scrollTrigger: { trigger: root.querySelector('.reach-heading'), start: 'top 88%', once: true }
        });
        gsap.fromTo(root.querySelector('.about__lead'), { filter: 'blur(3px)', opacity: .65, y: 8 }, {
          filter: 'blur(0px)', opacity: 1, y: 0, duration: .7, ease: 'power2.out',
          scrollTrigger: { trigger: root.querySelector('.about__lead'), start: 'top 90%', once: true }
        });
        gsap.fromTo(root.querySelectorAll('.about__copy > p:not(.about__lead)'), { y: 8, opacity: .85 }, {
          y: 0, opacity: 1, stagger: .08, ease: 'none',
          scrollTrigger: { trigger: root.querySelector('.about__copy'), start: 'top 80%', end: 'bottom 50%', scrub: .8 }
        });
        return () => lines.forEach((line, i) => { line.textContent = originals[i]; });
      }
      gsap.fromTo(sectionRef.current.querySelectorAll(".about__editorial > *, .about__copy > p"), { opacity: .55, filter: "blur(3px)", y: 12 }, {
        opacity: 1, filter: "blur(0px)", y: 0, stagger: .08, ease: "none",
        scrollTrigger: { trigger: sectionRef.current.querySelector(".about__editorial"), start: "top 95%", end: "top 42%", scrub: .8 }
      });
    }, sectionRef);
    return () => { mounted = false; context.revert(); };
  }, [aboutRoute]);
  return (
    <section ref={sectionRef} id="about" className={`section about${aboutRoute ? ' about--route' : ''}`} data-header-theme="light" aria-labelledby="about-title">
      <div className="container">
        <div className="about__grid">
          <div className="about__head">
            <p className="eyebrow">
              <span className="eyebrow__num">01</span>
              <span>Our Story</span>
            </p>
            {aboutRoute ? <AboutTitle /> : <EditorialHeadline as="h2" id="about-title" className="about__title" lines={TITLE_LINES} />}
          </div>

          <figure className="about__figure">
            <div className="about__figure-main">
              <img
                src="/images/site/weaving.jpg"
                alt="Rows of weaving machines on the Prem Textiles production floor in Karur"
                width="1080"
                height="758"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="about__figure-inset">
              <img
                src="/images/cotton-fold.jpg"
                alt="Soft folds of cotton linen, close up"
                width="800"
                height="1189"
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption>
              <span>Weaving floor</span>
              <span className="about__accent">Karur, India</span>
            </figcaption>
          </figure>

          <div className="about__editorial">
            <blockquote className="about__quote">
              {aboutRoute ? <>Demand Excellence? <em>Choose <span className="about__accent">Prem Textiles</span>.</em></> : <>“Demand Excellence? <em>Choose Prem Textiles.</em>”</>}
            </blockquote>

            <div className="about__copy">
              <p className="about__lead">
                <span className="about__accent">Prem Textiles</span> International is part of the Prem Group of Companies, a reputed name in home
                furnishings since <span className="about__accent">1977</span>. The company was founded by Mr. V. Veerappan and operates with the support
                of an experienced and professional management team. It has a strong reputation for delivering
                high-quality textile products while maintaining ethical and sustainable practices.
              </p>
              <p>
                With decades of industry expertise, we at Prem Textiles International are proud to be part of the
                Prem Group of Companies. Based in <span className="about__accent">Karur, India</span>—the heart of home textiles—we serve clients across the
                America, Europe, Australia, Japan, and more. Our success lies in our commitment to quality, skilled
                craftsmanship, modern technology, and timely delivery.
              </p>
              <p className="about__blend">
                <span className="about__blend-label">Our diverse fabric blends</span>
                Prem Textiles International specializes in various fabric blends to meet diverse customer
                preferences and needs.
              </p>
            </div>
          </div>

          <GlobalReach />
        </div>
      </div>
    </section>
  );
}


