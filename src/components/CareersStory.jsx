import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import content from '../data/editorial-content.json';
import './careers-story.css';

gsap.registerPlugin(ScrollTrigger);
const applyUrl = 'https://forms.gle/XvEE2LqLoutgoDqa8';

function CareerFrame({ src, alt = '', eager = false }) {
  const move = event => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const frame = event.currentTarget;
    const box = frame.getBoundingClientRect();
    frame.style.setProperty('--cx', ((event.clientX - box.left) / box.width - .5) * 10 + 'px');
    frame.style.setProperty('--cy', ((event.clientY - box.top) / box.height - .5) * 10 + 'px');
  };
  const reset = event => {
    event.currentTarget.style.removeProperty('--cx');
    event.currentTarget.style.removeProperty('--cy');
  };
  return <figure className="careers-frame" onPointerMove={move} onPointerLeave={reset}>
    <div className="careers-frame__depth"><img src={src} alt={alt}
      loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" /></div>
  </figure>;
}

function ApplyLink({ children }) {
  const move = event => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    el.style.setProperty('--mx', ((event.clientX - box.left) / box.width - .5) * 8 + 'px');
    el.style.setProperty('--my', ((event.clientY - box.top) / box.height - .5) * 6 + 'px');
  };
  const reset = event => {
    event.currentTarget.style.removeProperty('--mx');
    event.currentTarget.style.removeProperty('--my');
  };
  const ripple = event => {
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    el.style.setProperty('--rx', event.detail ? event.clientX - box.left + 'px' : '50%');
    el.style.setProperty('--ry', event.detail ? event.clientY - box.top + 'px' : '50%');
    el.classList.remove('is-rippling');
    void el.offsetWidth;
    el.classList.add('is-rippling');
  };
  return <a className="careers-apply" href={applyUrl} target="_blank" rel="noopener noreferrer"
    onPointerMove={move} onPointerLeave={reset} onClick={ripple}>
    <span className="careers-apply__roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>
  </a>;
}

function groupBlocks(blocks) {
  const groups = [];
  blocks.forEach(block => {
    if (block.tag === 'h3' || block.tag === 'h4') groups.push({ title: block.text, body: [] });
    else if (groups.length) groups[groups.length - 1].body.push(block.text);
  });
  return groups;
}

function Panels({ blocks, id }) {
  const [active, setActive] = useState(0);
  const root = useRef(null);
  useLayoutEffect(() => {
    if (active < 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.careers-panel.is-open .careers-panel__body > div', { y: 10, filter: 'blur(2px)', opacity: .7 }, {
        y: 0, filter: 'blur(0px)', opacity: 1, duration: .4, ease: 'power2.out', clearProps: 'transform,filter,opacity'
      });
    }, root);
    return () => ctx.revert();
  }, [active]);
  return <div ref={root} className="careers-panels">{groupBlocks(blocks).map(({ title, body }, i) => {
    const open = active === i;
    return <article className={'careers-panel' + (open ? ' is-open' : '')} key={title}>
      <h3><button type="button" id={id + '-button-' + i} aria-expanded={open}
        aria-controls={id + '-body-' + i} onClick={() => setActive(open ? -1 : i)}>
        <span>{title}</span><span className="careers-panel__mark" aria-hidden="true">{open ? '−' : '+'}</span>
      </button></h3>
      <div className="careers-panel__body" id={id + '-body-' + i} role="region"
        aria-labelledby={id + '-button-' + i} inert={!open}>
        <div>{body.map(text => <p key={text}>{text}</p>)}</div>
      </div>
    </article>;
  })}</div>;
}

function StoryHeading({ children }) {
  return <h2 aria-label={children}>{children.split(' ').map((word, i) =>
    <span className="careers-story__word" aria-hidden="true" key={i}><span>{word}</span>{' '}</span>)}</h2>;
}

export default function CareersStory() {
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
        const hero = q('.careers-story__hero');
        gsap.fromTo(hero.querySelector('.careers-frame'), { clipPath: 'inset(0 0 0 20%)' }, {
          clipPath: 'inset(0 0 0 0%)', ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top 35%', end: 'bottom top', scrub: 1 }
        });
        gsap.fromTo(hero.querySelector('.careers-frame__depth'), { xPercent: 8, scale: 1.15 }, {
          xPercent: 0, scale: 1, ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top 35%', end: 'bottom top', scrub: 1 }
        });
        gsap.fromTo(hero.querySelectorAll('.careers-story__char > span'), { yPercent: 100, filter: 'blur(2px)' }, {
          yPercent: 0, filter: 'blur(0px)', stagger: .012, duration: .65, ease: 'power3.out',
          clearProps: 'transform,filter'
        });
        gsap.fromTo(hero.querySelector('.careers-frame'), { xPercent: () => window.innerWidth > 900 ? 24 : 0 }, {
          xPercent: 0, ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top bottom', end: 'top 15%', scrub: 1 }
        });
        el.querySelectorAll('.careers-story__intro-copy p').forEach(copy => {
          gsap.fromTo(copy, { y: 8 }, {
            y: 0, ease: 'none',
            scrollTrigger: { trigger: copy, start: 'top 98%', end: 'top 65%', scrub: 1 }
          });
        });
        el.querySelectorAll('.careers-story__section').forEach((section, i) => {
          const heading = section.querySelector('h2');
          const tl = gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 95%', end: 'top 45%', scrub: 1 } });
          tl.fromTo(heading.querySelectorAll('.careers-story__word > span'), { yPercent: i ? -100 : 100, filter: 'blur(2px)' }, {
            yPercent: 0, filter: 'blur(0px)', stagger: .06, duration: .8, ease: 'none'
          }).fromTo(section.querySelector('.careers-panels'), { x: i ? -16 : 16 }, { x: 0, duration: .8, ease: 'none' }, .2);
        });
        const end = q('.careers-story__end');
        gsap.fromTo(end.querySelector('h2'), { y: 20, clipPath: 'inset(0 0 85% 0)' }, {
          y: 0, clipPath: 'inset(0 0 0% 0)', ease: 'none',
          scrollTrigger: { trigger: end, start: 'top 95%', end: 'top 55%', scrub: 1 }
        });
      }, el);
      return () => ctx.revert();
    });
    media.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const stage = el.querySelector('.careers-story__stage');
        const frame = stage.querySelector('.careers-frame');
        gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top 105px', end: '+=45%', pin: true, scrub: 1, invalidateOnRefresh: true } })
          .fromTo(frame, { clipPath: 'inset(10% 14%)' }, { clipPath: 'inset(0% 0%)', duration: 1, ease: 'none' })
          .fromTo(frame.querySelector('.careers-frame__depth'), { scale: 1.1, yPercent: -2 }, { scale: 1, yPercent: 0, duration: 1, ease: 'none' }, 0);
        gsap.fromTo(frame, { xPercent: 100 }, {
          xPercent: 0, ease: 'none',
          scrollTrigger: { trigger: stage, start: 'top bottom', end: 'top 105px', scrub: 1 }
        });
      }, el);
      return () => ctx.revert();
    });
    media.add('(max-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const stage = el.querySelector('.careers-story__stage');
        gsap.fromTo(stage.querySelector('.careers-frame'), { clipPath: 'inset(0 0 0 18%)' }, {
          clipPath: 'inset(0 0 0 0%)', ease: 'none',
          scrollTrigger: { trigger: stage, start: 'top 95%', end: 'top 35%', scrub: true }
        });
      }, el);
      return () => ctx.revert();
    });
    return () => {
      alive = false;
      images.forEach(img => img.removeEventListener('load', refresh));
      media.revert();
    };
  }, []);

  const sections = content.careers.sections;
  return <div ref={root} className="source-page careers-story" data-header-theme="light">
    <header className="source-header careers-story__hero">
      <div className="container source-header__inner">
        <div>
          <h1 aria-label={content.careers.heading[0].text}>{content.careers.heading[0].text.split(' ').map((word, i) =>
            <span className="careers-story__word" aria-hidden="true" key={i}>
              {Array.from(word).map((letter, j) => <span className="careers-story__char" key={j}><span>{letter}</span></span>)}
            </span>)}<span className="sr-only">{content.careers.heading[0].text}</span></h1>
          <ApplyLink>Apply Now</ApplyLink>
        </div>
        <CareerFrame src="/prem-editorial/careers-team.jpg" alt="Team at Prem Textiles" eager />
      </div>
    </header>
    <section className="source-section"><div className="container careers-story__intro-copy">
      {sections[0].blocks.filter(b => b.tag !== 'label').map(b => b.tag === 'h2'
        ? <h2 key={b.text}>{b.text}</h2> : <p key={b.text}>{b.text}</p>)}
    </div></section>
    <section className="careers-story__stage" aria-label="Team at Prem Textiles">
      <CareerFrame src="/prem-editorial/careers-header.jpg" />
    </section>
    {[sections[1], sections[2]].map((section, i) => <section key={section.name}
      className={'source-section careers-story__section' + (i ? ' source-section--dark' : '')}>
      <div className="container careers-story__columns">
        <div>{section.blocks.filter(b => ['h2', 'p'].includes(b.tag) && !groupBlocks(section.blocks).some(g => g.body.includes(b.text)))
          .map(b => b.tag === 'h2' ? <StoryHeading key={b.text}>{b.text}</StoryHeading> : <p key={b.text}>{b.text}</p>)}</div>
        <Panels blocks={section.blocks} id={'careers-' + i} />
      </div>
    </section>)}
    <section className="source-section careers-story__end"><div className="container">
      <h2>{sections[3].blocks.find(b => b.tag === 'h2').text}</h2>
      <p>{sections[3].blocks.find(b => b.tag === 'p').text}</p>
      <ApplyLink>Apply Now via Google Forms</ApplyLink>
      <p>Or email your CV to <a className="editorial-page__link" href="mailto:info@premtextile.com">info@premtextile.com</a></p>
    </div></section>
  </div>;
}
