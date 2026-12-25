import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import content from '../data/editorial-content.json';
import './csr-story.css';

gsap.registerPlugin(ScrollTrigger);

const asset = name => '/prem-editorial/' + name;

function StoryPhoto({ name, alt, eager = false }) {
  return <figure className="csr-story__photo">
    <div className="csr-story__depth">
      <img src={asset(name)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </div>
  </figure>;
}

function WordHeading({ children, as: Tag = 'h2' }) {
  return <Tag className="csr-story__heading" aria-label={children}>
    {children.split(' ').map((word, i) =>
      <span className="csr-story__word" aria-hidden="true" key={i}><span>{word}</span>{' '}</span>)}
  </Tag>;
}

export default function CsrStory() {
  const root = useRef(null);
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
        const q = selector => el.querySelector(selector);
        const all = selector => [...el.querySelectorAll(selector)];
        const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
        intro.fromTo('.csr-story__letter > span', { yPercent: 105 }, {
          yPercent: 0, duration: .8, stagger: .055
        }).fromTo('.csr-story__summary', { y: 14, filter: 'blur(2px)', opacity: .7 }, {
          y: 0, filter: 'blur(0px)', opacity: 1, duration: .8
        }, .18);
        gsap.fromTo(all('.csr-story__summary p'), { color: '#57524d' }, {
          color: '#1b1c1c', stagger: .12, ease: 'none',
          scrollTrigger: { trigger: q('.csr-story__intro'), start: 'top 30%', end: 'bottom 15%', scrub: true }
        });
        all('.csr-story__word > span').forEach(word => {
          gsap.fromTo(word, { yPercent: 85 }, {
            yPercent: 0, duration: .7, ease: 'power3.out',
            scrollTrigger: { trigger: word.parentElement, start: 'top 95%', once: true }
          });
        });
        const community = q('.csr-story__intro');
        const photo = community.querySelector('.csr-story__photo');
        gsap.fromTo(photo, { clipPath: 'inset(0 0 0 14%)' }, {
          clipPath: 'inset(0 0 0 0%)', ease: 'none',
          scrollTrigger: { trigger: community, start: 'top bottom', end: 'center 35%', scrub: 1 }
        });
        gsap.fromTo(photo.querySelector('.csr-story__depth'), { scale: 1.14, xPercent: 4, yPercent: -2 }, {
          scale: 1.02, xPercent: 0, yPercent: 1, ease: 'none',
          scrollTrigger: { trigger: community, start: 'top bottom', end: 'bottom top', scrub: true }
        });
        all('.csr-story__energy .csr-story__figure').forEach((figure, i) => {
          const frame = figure.querySelector('.csr-story__photo');
          const tl = gsap.timeline({ scrollTrigger: { trigger: figure, start: 'top 95%', end: 'center 35%', scrub: 1 } });
          tl.fromTo(frame, { clipPath: i ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1 }, 0)
            .fromTo(frame.querySelector('.csr-story__depth'), { scale: 1.12, yPercent: i ? 2 : -2 }, { scale: 1.02, yPercent: 0, duration: 1 }, 0)
            .fromTo(figure.querySelector('p'), { y: 8, opacity: .6 }, { y: 0, opacity: 1, duration: .5 }, .5);
        });
        const health = q('.csr-story__health');
        gsap.fromTo(health.querySelector('.csr-story__photo'), { clipPath: 'inset(0 0 0 22%)' }, {
          clipPath: 'inset(0 0 0 0%)', ease: 'none',
          scrollTrigger: { trigger: health, start: 'top 90%', end: 'bottom 35%', scrub: 1 }
        });
        gsap.fromTo(health.querySelector('.csr-story__depth'), { scale: 1.1, yPercent: -2 }, {
          scale: 1.02, yPercent: 2, ease: 'none',
          scrollTrigger: { trigger: health, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      }, el);
      return () => ctx.revert();
    });

    media.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      el.classList.add('csr-story--pinned');
      const ctx = gsap.context(() => {
        const sequence = el.querySelector('.csr-story__sequence');
        const panels = [...sequence.querySelectorAll('article')];
        gsap.set(panels.slice(1), { opacity: 0 });
        const tl = gsap.timeline({ scrollTrigger: { trigger: sequence, start: 'top 105px', end: '+=180%', pin: true, scrub: 1, invalidateOnRefresh: true } });
        panels.forEach((panel, i) => {
          const frame = panel.querySelector('.csr-story__photo');
          const depth = panel.querySelector('.csr-story__depth');
          const at = i * 1.2;
          if (i) {
            tl.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: .45 }, at)
              .fromTo(frame, { clipPath: i % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: .7 }, at)
              .to(panels[i - 1], { opacity: 0, duration: .4 }, at + .25);
          }
          tl.fromTo(depth, { scale: 1.1, yPercent: i % 2 ? 2 : -2 }, { scale: 1.02, yPercent: 0, duration: 1.2, ease: 'none' }, at);
        });
      }, el);
      const sequence = el.querySelector('.csr-story__sequence');
      const clean = [...sequence.querySelectorAll('.csr-story__photo')].map(frame => {
        const move = event => {
          const box = frame.getBoundingClientRect();
          frame.style.setProperty('--px', ((event.clientX - box.left) / box.width - .5) * 8 + 'px');
          frame.style.setProperty('--py', ((event.clientY - box.top) / box.height - .5) * 8 + 'px');
        };
        const leave = () => { frame.style.removeProperty('--px'); frame.style.removeProperty('--py'); };
        sequence.addEventListener('pointermove', move);
        sequence.addEventListener('pointerleave', leave);
        return () => { sequence.removeEventListener('pointermove', move); sequence.removeEventListener('pointerleave', leave); leave(); };
      });
      return () => { clean.forEach(fn => fn()); ctx.revert(); el.classList.remove('csr-story--pinned'); };
    });
    return () => {
      alive = false;
      images.forEach(img => img.removeEventListener('load', refresh));
      media.revert();
    };
  }, []);

  const initiatives = [
    ['csr-health.png', 'A medical awareness camp'],
    ['csr-community.png', 'A person planting a sapling'],
    ['csr-eco.jpeg', 'Recycling symbol on textile']
  ];
  return <div ref={root} className="csr-story" data-header-theme="light">
    <section className="ec-wrap csr-story__intro">
      <div>
        <h1 aria-label="CSR">{Array.from('CSR').map(letter => <span className="csr-story__letter" aria-hidden="true" key={letter}><span>{letter}</span></span>)}</h1>
        <div className="csr-story__summary">{content.csr.sections[0].blocks.map(p => <p key={p.text}>{p.text}</p>)}</div>
      </div>
      <div className="csr-story__community">
        <StoryPhoto name="csr-healthcare.jpg" alt="Schoolchildren holding up their materials" eager />
        <WordHeading>Community support initiatives</WordHeading>
      </div>
    </section>
    <section className="ec-wrap csr-story__sequence">
      {initiatives.map(([name, alt], i) => <article key={name}>
        <WordHeading as="h3">{content.csr.sections[1].blocks[i].text}</WordHeading>
        <StoryPhoto name={name} alt={alt} />
      </article>)}
    </section>
    <section className="ec-wrap csr-story__health">
      <div><WordHeading>Our Journey in Healthcare Awareness</WordHeading></div>
      <StoryPhoto name="csr-health.png" alt="A medical awareness camp" />
    </section>
    <section className="ec-wrap csr-story__energy">
      <WordHeading>{content.csr.sections[3].blocks[0].text}</WordHeading>
      <div>{[['csr-solar.webp', 'Solar energy installation'], ['csr-wind.jpg', 'Wind energy installation']].map(([name, label]) =>
        <div className="csr-story__figure" key={name}><StoryPhoto name={name} alt={label} /><p>{label}</p></div>)}</div>
    </section>
  </div>;
}
