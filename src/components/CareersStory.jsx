import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ActionButton from './ActionButton.jsx';
import WeavingReveal from './WeavingReveal.jsx';
import content from '../data/editorial-content.json';
import './careers-story.css';

gsap.registerPlugin(ScrollTrigger);
const applyUrl = 'https://forms.gle/XvEE2LqLoutgoDqa8';
const sections = content.careers.sections;
const block = (section, tag) => section.blocks.find(item => item.tag === tag)?.text;
const groups = section => {
  const result = [];
  section.blocks.forEach(item => {
    if (item.tag === 'h3' || item.tag === 'h4') result.push({ title: item.text, body: [] });
    else if (item.tag === 'p' && result.length) result.at(-1).body.push(item.text);
  });
  return result;
};

function ApplyLink({ children }) {
  return <ActionButton className="careers-apply" href={applyUrl} target="_blank" rel="noopener noreferrer">{children}</ActionButton>;
}

function Heading({ children, as: Tag = 'h2' }) {
  return <Tag className="careers-heading-mask"><span data-careers-heading>{children}</span></Tag>;
}

function Workplace() {
  const benefits = groups(sections[1]);
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const previous = useRef(0);
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const changed = previous.current !== active;
    previous.current = active;
    const ctx = gsap.context(() => {
      gsap.fromTo(root.current.querySelector('.careers-benefit__body.is-active > div'),
        { y: 14, clipPath: 'inset(100% 0 0 0)' },
        { y: 0, clipPath: 'inset(0% 0 0 0)', duration: .65, ease: 'power3.out', clearProps: 'transform,clipPath' });
      if (changed) {
        const figure = root.current.closest('.careers-workplace__grid').querySelector('.careers-workplace__figure');
        gsap.fromTo(figure, { clipPath: 'inset(0 0 0 2%)' }, {
          clipPath: 'inset(0 0 0 0)', duration: .7, ease: 'power3.out', clearProps: 'clipPath'
        });
      }
    }, root);
    return () => ctx.revert();
  }, [active]);
  useLayoutEffect(() => {
    const el = root.current;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const tabs = [...el.querySelectorAll('[role="tab"]')];
        const tl = gsap.timeline({ scrollTrigger: {
          trigger: el, start: 'top 85%', once: true
        } });
        [0, 1].forEach(side => {
          tl.fromTo(tabs.slice(side * 3, side * 3 + 3), {
            x: side ? 100 : -100, clipPath: side ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'
          }, { x: 0, clipPath: 'inset(0 0% 0 0%)', duration: 1.1, ease: 'power3.out' }, 0);
        });
      }, el);
      return () => ctx.revert();
    });
    return () => media.revert();
  }, []);
  const selectKey = (event, index) => {
    let next;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % benefits.length;
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + benefits.length - 1) % benefits.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = benefits.length - 1;
    if (next === undefined) return;
    event.preventDefault(); setActive(next);
    root.current.querySelector('#careers-benefit-tab-' + next)?.focus();
  };
  return <div className="careers-workplace__grid">
    <WeavingReveal className="careers-workplace__figure" parallax={false} src="/prem-editorial/careers-header.jpg"
      alt="People working together at a table" />
    <div ref={root} className="careers-benefits">
      <div role="tablist" aria-label="Workplace benefits" aria-orientation="vertical" className="careers-benefits__tabs">
        {benefits.map(({ title }, i) => <button type="button" role="tab" key={title}
          id={'careers-benefit-tab-' + i} aria-controls={'careers-benefit-panel-' + i}
          aria-selected={active === i} tabIndex={active === i ? 0 : -1}
          onMouseEnter={() => { if (window.matchMedia('(hover: hover)').matches) setActive(i); }}
          onFocus={() => setActive(i)} onClick={() => setActive(i)} onKeyDown={e => selectKey(e, i)}>
          <span>{title}</span>
        </button>)}
      </div>
      <div className="careers-benefits__panels">
        {benefits.map(({ title, body }, i) => <div key={title} role="tabpanel"
          id={'careers-benefit-panel-' + i} aria-labelledby={'careers-benefit-tab-' + i}
          className={'careers-benefit__body' + (active === i ? ' is-active' : '')} hidden={false}
          aria-hidden={active !== i} inert={active !== i}>
          <div>{body.map(text => <p key={text}>{text}</p>)}</div>
        </div>)}
      </div>
    </div>
  </div>;
}

export default function CareersStory() {
  const root = useRef(null);
  useLayoutEffect(() => {
    const el = root.current;
    let alive = true;
    const refresh = () => { if (alive) ScrollTrigger.refresh(); };
    const images = [...el.querySelectorAll('img')];
    images.forEach(img => img.addEventListener('load', refresh));
    document.fonts?.ready.then(refresh);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const hero = el.querySelector('.careers-hero');
        const lines = hero.querySelectorAll('[data-hero-line]');
        gsap.timeline().fromTo(lines, { yPercent: 110 }, {
          yPercent: 0, duration: .9, stagger: .09, ease: 'power3.out', clearProps: 'transform'
        }).fromTo(hero.querySelector('.careers-hero__action'), { y: 12, opacity: .6 }, {
          y: 0, opacity: 1, duration: .55, ease: 'power3.out', clearProps: 'transform,opacity'
        }, '-=.25');
        const frame = hero.querySelector('.careers-hero__photo');
        gsap.fromTo(frame, { width: '72%' }, {
          width: '100%', ease: 'none', scrollTrigger: {
            trigger: frame, start: 'clamp(top 85%)', end: 'top 15%', scrub: .8, invalidateOnRefresh: true
          }
        });
        gsap.fromTo(frame.querySelector('img'), { scale: 1 }, {
          scale: 1.12, ease: 'none', scrollTrigger: {
            trigger: frame, start: 'clamp(top 85%)', end: 'top 15%', scrub: .8, invalidateOnRefresh: true
          }
        });
        el.querySelectorAll('[data-careers-reveal]').forEach(section => {
          const heading = section.querySelectorAll('[data-careers-heading]');
          const copy = section.querySelectorAll('[data-careers-copy]');
          const tl = gsap.timeline({ scrollTrigger: {
            trigger: section, start: 'top 94%', end: 'top 40%', scrub: 1, invalidateOnRefresh: true
          } });
          if (heading.length) tl.fromTo(heading, {
            yPercent: 110,
            x: section.matches('.careers-department') ? (Array.from(section.parentNode.querySelectorAll('.careers-department')).indexOf(section) % 2 ? 20 : -20) : 0
          }, {
            yPercent: 0, x: 0, stagger: .09, duration: .9, ease: 'power3.out'
          }, 0);
          if (copy.length) tl.fromTo(copy, { y: 18, clipPath: 'inset(0 0 100% 0)' }, {
            y: 0, clipPath: 'inset(0 0 0% 0)', stagger: .08, duration: .9, ease: 'power3.out'
          }, .14);
        });
        const rows = [...el.querySelectorAll('.careers-department')];
        const rowTimeline = gsap.timeline({ scrollTrigger: {
          trigger: el.querySelector('.careers-department-list'), start: 'top 85%', once: true
        } });
        [0, 1].forEach(side => {
          rowTimeline.fromTo(rows.filter((_, i) => i % 2 === side), {
            x: side ? 100 : -100, clipPath: side ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'
          }, {
            x: 0, clipPath: 'inset(0 0% 0 0%)', duration: 1.1, stagger: .08, ease: 'power3.out'
          }, 0);
        });
      }, el);
      return () => ctx.revert();
    });
    return () => {
      alive = false; images.forEach(img => img.removeEventListener('load', refresh)); media.revert();
    };
  }, []);

  const intro = sections[0], culture = sections[1], hiring = sections[2], apply = sections[3];
  return <div ref={root} className="careers-story" data-header-theme="light">
    <header className="careers-hero">
      <div className="container careers-hero__copy">
        <h1 aria-label={content.careers.heading[0].text}>
          <span className="careers-line-mask"><span data-hero-line>Build Your Career</span></span>{' '}
          <span className="careers-line-mask"><span data-hero-line>with Prem Textiles</span></span>
        </h1>
        <div className="careers-hero__action"><ApplyLink>Apply Now</ApplyLink></div>
      </div>
      <figure className="careers-hero__photo">
        <img src="/prem-editorial/careers-team.jpg" alt="Team at Prem Textiles" fetchPriority="high" decoding="async" />
      </figure>
    </header>
    <section className="careers-intro container" data-careers-reveal>
      <div><p className="careers-label">{block(intro, 'label')}</p><Heading>{block(intro, 'h2')}</Heading></div>
      <div className="careers-intro__copy">{intro.blocks.filter(b => b.tag === 'p').map(b =>
        <p key={b.text} data-careers-copy>{b.text}</p>)}</div>
    </section>
    <section className="careers-culture" data-careers-reveal>
      <div className="container">
        <div className="careers-section-head">
          <p className="careers-label">{block(culture, 'label')}</p>
          <Heading>{block(culture, 'h2')}</Heading>
          <p data-careers-copy>{block(culture, 'p')}</p>
        </div>
        <Workplace />
      </div>
    </section>
    <section className="careers-departments container">
      <div className="careers-section-head" data-careers-reveal>
        <p className="careers-label">{block(hiring, 'label')}</p>
        <Heading>{block(hiring, 'h2')}</Heading>
      </div>
      <div className="careers-department-list">
      {groups(hiring).map(({ title, body }) => <article className="careers-department" key={title}>
        <Heading as="h3">{title}</Heading>
        <div data-careers-copy>{body.map(text => <p key={text}>{text}</p>)}</div>
        <ApplyLink>Apply Now</ApplyLink>
      </article>)}
      </div>
    </section>
    <section className="careers-apply-section" data-careers-reveal>
      <div className="container careers-apply-section__inner">
        <div><p className="careers-label">{block(apply, 'label')}</p><Heading>{block(apply, 'h2')}</Heading></div>
        <div className="careers-apply-section__copy">
          <p data-careers-copy>{block(apply, 'p')}</p>
          <ApplyLink>Apply Now via Google Forms</ApplyLink>
          <p>Or email your CV to <a href="mailto:info@premtextile.com">info@premtextile.com</a></p>
        </div>
      </div>
    </section>
  </div>;
}
