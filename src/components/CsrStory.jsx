import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import content from '../data/editorial-content.json';
import CsrPhoto from './CsrPhoto';
import CsrInitiatives from './CsrInitiatives.jsx';
import './csr-story.css';

gsap.registerPlugin(ScrollTrigger);
const paragraphs = content.csr.sections[0].blocks.map(block => block.text);
const initiatives = [
  { title: 'Education', image: 'csr-healthcare.jpg', alt: 'Schoolchildren holding up their materials', text: 'Through this trust, children from below the poverty line are sponsored for their school and college education.' },
  { title: 'Community Development', image: 'csr-community.png', alt: 'A person planting a sapling', text: 'During the COVID-19 pandemic, we extended our support by providing a community hall for public use and emergency needs.' },
  { title: 'Sustainable Livelihoods', image: 'csr-eco.jpeg', alt: 'Recycling symbol on textile', text: 'We actively support self-help groups, cottage industries, and village cooperative societies by creating sustainable job opportunities.' }
];
const energy = [
  { image: 'csr-solar.webp', title: 'Solar energy installation' },
  { image: 'csr-wind.jpg', title: 'Wind energy installation' }
];

function TextLines({ children, onSelect = false, once = false }) {
  const ref = useRef(null);
  const [lines, setLines] = useState([children]);
  useLayoutEffect(() => {
    const el = ref.current;
    const measure = () => {
      const probe = document.createElement('span');
      Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', width: el.clientWidth + 'px', font: 'inherit', whiteSpace: 'normal' });
      probe.textContent = children;
      el.appendChild(probe);
      const node = probe.firstChild, range = document.createRange(), result = [];
      let offset = 0, top = -1;
      for (const word of children.split(' ')) {
        range.setStart(node, offset); range.setEnd(node, offset + word.length);
        const y = range.getBoundingClientRect().top;
        if (y !== top) { result.push(word); top = y; } else result[result.length - 1] += ' ' + word;
        offset += word.length + 1;
      }
      probe.remove();
      setLines(previous => previous.join('\n') === result.join('\n') ? previous : result);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    document.fonts?.ready.then(() => { if (el.isConnected) measure(); });
    return () => observer.disconnect();
  }, [children]);
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.csr-line-inner', { yPercent: 105 }, {
        yPercent: 0, duration: .65, stagger: .07, ease: 'power3.out',
        ...(onSelect ? {} : { scrollTrigger: once
          ? { trigger: ref.current, start: 'top 92%', once: true, invalidateOnRefresh: true }
          : { trigger: ref.current, start: 'top 95%', end: 'top 50%', scrub: .8 } })
      });
    }, ref);
    return () => ctx.revert();
  }, [lines, onSelect, once]);
  return <p ref={ref} className="csr-text-lines" aria-label={children}>
    {lines.map((line, i) => <span className="csr-line-mask" key={i} aria-hidden="true"><span className="csr-line-inner">{line}</span></span>)}
  </p>;
}

export default function CsrStory() {
  const root = useRef(null);
  const [source, setSource] = useState(null);
  useLayoutEffect(() => {
    const el = root.current;
    const media = gsap.matchMedia();
    let alive = true;
    const refresh = () => { if (alive) ScrollTrigger.refresh(); };
    const images = [...el.querySelectorAll('img')];
    images.forEach(img => img.addEventListener('load', refresh));
    document.fonts?.ready.then(refresh);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo('.csr-hero-line > span', { yPercent: 105 }, { yPercent: 0, duration: .85, stagger: .1, ease: 'power3.out' });
        el.querySelectorAll('[data-reveal]').forEach((section, i) => {
          const mask = section.querySelector('.csr-mask');
          const photo = section.querySelector('.csr-photo');
          const direction = section.dataset.reveal;
          const values = { zoom: 1.06, drift: 0, reveal: 0, direction: direction === 'center' ? 2 : direction === 'right' ? 1 : 0 };
          const start = direction === 'center' ? 'inset(0 50% 0 50%)' : direction === 'right' ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
          const tl = gsap.timeline({ scrollTrigger: { trigger: section, start: i === 0 ? 'top 98%' : 'top 92%', end: 'top 35%', scrub: 1, invalidateOnRefresh: true } });
          if (mask) tl.fromTo(mask, { clipPath: start }, { clipPath: 'inset(0 0% 0 0%)', duration: 1, ease: 'none' }, 0);
          if (photo) tl.to(values, { zoom: 1.02, drift: .008, reveal: 1, duration: 1, ease: 'none', onUpdate: () => photo.csrUpdate?.(values) }, 0);
          section.querySelectorAll('.csr-reveal-text').forEach((text, j) => {
            tl.fromTo(text, { y: 18, clipPath: 'inset(0 0 100% 0)' }, { y: 0, clipPath: 'inset(0 0 0% 0)', duration: .65, ease: 'none' }, j * .08);
          });
        });
        el.querySelectorAll('.csr-band').forEach(band => {
          gsap.fromTo(band, { clipPath: 'inset(8% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', ease: 'none', scrollTrigger: { trigger: band, start: 'top 95%', end: 'top 60%', scrub: .8 } });
        });
        const health = el.querySelector('.csr-health');
        const journey = health.querySelector('.csr-journey');
        gsap.fromTo(journey.querySelector('.csr-journey__rule'), { scaleX: 0, opacity: 0 }, {
          scaleX: 1, opacity: 1, duration: .9, ease: 'power3.out',
          scrollTrigger: { trigger: journey, start: 'top 92%', once: true, invalidateOnRefresh: true }
        });
        const colors = { background: '#e6dac7' };
        gsap.to(colors, {
          background: '#202220', ease: 'none',
          scrollTrigger: { trigger: health, start: 'top 95%', end: 'top 15%', scrub: .8 },
          onUpdate: () => {
            health.style.backgroundColor = colors.background;
            const rgb = gsap.utils.splitColor(colors.background);
            const light = (rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722) > 118;
            health.classList.toggle('csr-health--light-contrast', light);
          }
        });
      }, el);
      return () => {
        ctx.revert();
        const health = el.querySelector('.csr-health');
        health.style.removeProperty('background-color');
        health.classList.remove('csr-health--light-contrast');
      };
    });
    return () => { alive = false; images.forEach(img => img.removeEventListener('load', refresh)); media.revert(); };
  }, []);

  return <div ref={root} className="csr-story">
    <section className="csr-hero ec-wrap" data-header-theme="light">
      <h1>{['Beyond Textiles.', 'Building Better Lives.'].map(line => <span className="csr-hero-line" key={line}><span>{line}</span></span>)}</h1>
      <div className="csr-hero-body" data-reveal="left">
        <div className="csr-mask"><CsrPhoto name="csr-healthcare.jpg" alt="Schoolchildren holding up their materials" eager /></div>
        <div className="csr-hero-copy">
          <h2>Annai Angammal Arakattalai</h2>
          {paragraphs.map(p => <p key={p}>{p}</p>)}
        </div>
      </div>
    </section>
    <CsrInitiatives items={initiatives} />
    <section className="csr-health csr-band" data-header-theme="dark">
      <div className="ec-wrap csr-health-inner" data-reveal="center">
        <div className="csr-mask"><CsrPhoto name="csr-health.png" alt="A medical awareness camp" /></div>
        <div>
          <h2 className="csr-reveal-text">Care that reaches beyond.</h2>
          <h3 className="csr-reveal-text">{content.csr.sections[1].blocks[0].text}</h3>
          <TextLines>{paragraphs[1]}</TextLines>
          <div className="csr-journey">
            <TextLines once>{content.csr.sections[2].blocks[0].text}</TextLines>
            <span className="csr-journey__rule" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
    <section className="csr-energy csr-band" data-header-theme="light">
      <div className="ec-wrap">
        <h2>Powering a responsible future.</h2>
        <h3>{content.csr.sections[3].blocks[0].text}</h3>
        <div className={'csr-energy-gallery' + (source !== null ? ' csr-energy-gallery--' + source : '')}>
          {energy.map((item, i) => <div className="csr-energy-item" key={item.image} data-reveal={i ? 'right' : 'left'}>
            <button type="button" aria-pressed={source === i} onClick={() => setSource(source === i ? null : i)}>
              <div className="csr-mask"><CsrPhoto name={item.image} alt="" /></div>
              <span>{item.title}</span>
            </button>
          </div>)}
        </div>
      </div>
    </section>
  </div>;
}
