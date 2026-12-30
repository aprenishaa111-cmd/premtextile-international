import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INFRA_METRICS } from '../data/site.js';
import { INFRA_JOURNEY } from '../data/infra-stages.js';
import './infrastructure-story.css';

gsap.registerPlugin(ScrollTrigger);

// Values and units are quoted directly from the corresponding stage copy.
const STAGE_VALUES = {
  '03': [['100,000', 'meters per month']],
  '04': [['100,000', 'kg processed monthly']],
  '05': [['100,000', 'Kgs monthly']],
  '06': [['18', 'heads']],
  '07': [['3,50,000', 'meters per month']],
  '09': [['400', 'machines'], ['15,00,000', 'pieces every month']],
};

function formatStageValue(value, original) {
  const digits = String(Math.round(value));
  const groups = original.split(',');
  if (groups.length === 1) return digits;
  const parts = [];
  let end = digits.length;
  for (let i = groups.length - 1; i > 0 && end > 0; i--) {
    const start = Math.max(0, end - groups[i].length);
    parts.unshift(digits.slice(start, end));
    end = start;
  }
  if (end > 0) parts.unshift(digits.slice(0, end));
  return parts.join(',');
}

function revealStageValues(timeline, sheet, at) {
  sheet.querySelectorAll('[data-stage-value]').forEach(node => {
    const original = node.dataset.stageValue;
    const value = Number(original.replace(/,/g, ''));
    const counter = { value: 0 };
    timeline.fromTo(counter, { value: 0 }, {
      value, duration: .65, ease: 'power2.out',
      onUpdate: () => { node.textContent = formatStageValue(counter.value, original); }
    }, at);
  });
}

function StageNavigation({ index, onNavigate, className = '' }) {
  return <nav className={'infra-stage-nav ' + className} aria-label="Manufacturing stage navigation">
    <span className="infra-stage-nav__count" aria-label={'Stage ' + (index + 1) + ' of ' + INFRA_JOURNEY.length}>
      {String(index + 1).padStart(2, '0')} / {String(INFRA_JOURNEY.length).padStart(2, '0')}
    </span>
    {[-1, 1].map(direction => <button key={direction} type="button"
      aria-label={direction < 0 ? 'Previous manufacturing stage' : 'Next manufacturing stage'}
      disabled={direction < 0 ? index === 0 : index === INFRA_JOURNEY.length - 1}
      onClick={() => onNavigate(index + direction)}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"
        style={direction < 0 ? { transform: 'rotate(180deg)' } : undefined}>
        <path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>)}
  </nav>;
}

function Capacity({ metric }) {
  return <li className="infra-sheet__metric">
    <p className="infra-sheet__value">
      <strong aria-label={metric.value}>
        {Array.from(metric.value, (char, i) => <span key={i} aria-hidden="true"
          data-digit={/\d/.test(char) ? char : undefined}>{char}</span>)}
      </strong>
      <span>{metric.unit}</span>
    </p>
    <h2>{metric.label}</h2>
    <p>{metric.note}</p>
  </li>;
}

function ManufacturingSheet({ item, index, onNavigate }) {
  const title = item.stage === 'Ware-housing' ? 'Warehousing' : item.stage;
  const values = STAGE_VALUES[item.no] || [];
  return <article className="infra-sheet" id={'infra-stage-' + item.no} aria-labelledby={'infra-title-' + item.no}
    data-odd={index % 2 === 0 ? 'true' : 'false'} style={{ '--sheet-order': index + 1 }}>
    <div className="infra-sheet__surface">
      <div className="container infra-sheet__layout">
        <span className="infra-sheet__number" aria-hidden="true">({item.no})</span>
        <div className="infra-sheet__content">
          <h2 id={'infra-title-' + item.no}><span className="infra-sheet__title-mask"><span>{title}</span></span></h2>
          <div className="infra-sheet__image">
            <img src={item.src} alt={item.stage + ' production'} loading={index < 2 ? 'eager' : 'lazy'} decoding="async" />
          </div>
          {values.length > 0 && <div className="infra-sheet__data">
            {values.map(([value, unit]) => <p key={value} className="infra-sheet__datum">
              <span className="sr-only">{value} {unit}</span>
              <span aria-hidden="true" className="infra-sheet__datum-value" data-stage-value={value}>{value}</span>
              <span aria-hidden="true" className="infra-sheet__datum-unit">{unit}</span>
            </p>)}
          </div>}
          <p className="infra-sheet__description">{item.text}</p>
        </div>
      </div>
    </div>
    <StageNavigation index={index} onNavigate={onNavigate} className="infra-stage-nav--inline" />
  </article>;
}

export default function Infrastructure() {
  const root = useRef(null);
  const scrollTarget = useRef(null);
  const [activeStage, setActiveStage] = useState(0);
  const navigate = index => {
    if (index < 0 || index >= INFRA_JOURNEY.length) return;
    if (scrollTarget.current) {
      scrollTarget.current(index);
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.current?.querySelectorAll('.infra-sheet')[index]?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  };
  useLayoutEffect(() => {
    const el = root.current;
    let alive = true;
    const refresh = () => { if (alive) ScrollTrigger.refresh(); };
    const images = [...el.querySelectorAll('img')];
    images.forEach(img => img.addEventListener('load', refresh));
    document.fonts?.ready.then(refresh);
    const media = gsap.matchMedia();
    media.add({ motion: '(prefers-reduced-motion: no-preference)',
      desktop: '(min-width: 901px) and (min-height: 760px)' }, mediaContext => {
      if (!mediaContext.conditions.motion) return;
      const ctx = gsap.context(() => {
        gsap.timeline({ defaults: { ease: 'power3.out', duration: .9 } })
          .fromTo('.infra-overview-mask > span', { xPercent: -12, clipPath: 'inset(0 100% 0 0)' },
            { xPercent: 0, clipPath: 'inset(0 0% 0 0)', stagger: .1 }, 0);
        el.querySelectorAll('[data-digit]').forEach(digit => {
          const target = Number(digit.dataset.digit);
          // Metrics already visible on entry should retain their complete values.
          if (digit.getBoundingClientRect().top < window.innerHeight * .98) return;
          const counter = { value: 0 };
          const render = () => { digit.textContent = String(Math.round(counter.value)); };
          gsap.to(counter, {
            value: target, duration: 1, ease: 'none',
            onUpdate: render,
            scrollTrigger: { trigger: digit.closest('li'), start: 'top 98%', end: 'top 68%', scrub: 1, invalidateOnRefresh: true,
              onRefresh: self => { counter.value = target * self.progress; render(); } }
          });
        });
        const sheets = [...el.querySelectorAll('.infra-sheet')];
        const stack = el.querySelector('.infra-sheet-page__stack');
        const desktop = mediaContext.conditions.desktop;
        const fits = desktop && sheets.every(sheet => {
          const layout = sheet.querySelector('.infra-sheet__layout');
          return layout.offsetHeight + 104 <= window.innerHeight - 90;
        });
        if (fits) {
          // Pin one viewport and give every sheet its own native scroll interval.
          // The middle 60% contains no tweens, leaving the copy stationary.
          stack.classList.add('is-paced');
          const distance = () => Math.round(window.innerHeight * 1.45);
          const sequence = gsap.timeline({ scrollTrigger: {
            trigger: stack, start: 'top 90px',
            end: () => '+=' + distance() * sheets.length,
            pin: true, pinSpacing: true, scrub: 1.5, anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: self => setActiveStage(Math.min(sheets.length - 1, Math.floor(self.progress * sheets.length + .1)))
          } });
          scrollTarget.current = index => {
            const trigger = sequence.scrollTrigger;
            const target = trigger.start + (index + .25) * distance();
            window.scrollTo({ top: target, behavior: 'smooth' });
          };
          const clock = { progress: 0 };
          sequence.to(clock, { progress: 1, duration: sheets.length, ease: 'none' }, 0);
          gsap.set(sheets.slice(1), { yPercent: 100 });
          sheets.forEach((sheet, index) => {
            const image = sheet.querySelector('.infra-sheet__image');
            const photo = image.querySelector('img');
            const title = sheet.querySelector('.infra-sheet__title-mask > span');
            const description = sheet.querySelector('.infra-sheet__description');
            const odd = index % 2 === 0;
            const entrance = index === 0 ? 0 : index - .2;
            if (index > 0) {
              sequence.to(sheet, { yPercent: 0, duration: .2, ease: 'none' }, entrance);
              sequence.to(sheets[index - 1].querySelector('.infra-sheet__surface'), {
                scale: .97, filter: 'brightness(.82)', transformOrigin: 'center top',
                duration: .2, ease: 'none'
              }, entrance);
            }
            sequence.fromTo(image, { clipPath: odd ? 'inset(48% 48% 48% 48%)' : 'inset(100% 0% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: .4, ease: 'none' }, entrance)
              .fromTo(photo, { scale: 1.13 }, { scale: 1, duration: .4, ease: 'none' }, entrance)
              .fromTo(title, { yPercent: 100 }, { yPercent: 0, duration: .2, ease: 'none' }, entrance)
              .fromTo(description, { clipPath: 'inset(0 100% 0 0)' }, {
                clipPath: 'inset(0 0% 0 0)', duration: .2, ease: 'none'
              }, entrance + .2);
            revealStageValues(sequence, sheet, entrance + .1);
          });
          return () => { scrollTarget.current = null; stack.classList.remove('is-paced'); };
        }
        sheets.forEach((sheet, index) => {
          const image = sheet.querySelector('.infra-sheet__image');
          const photo = image.querySelector('img');
          const title = sheet.querySelector('.infra-sheet__title-mask > span');
          const description = sheet.querySelector('.infra-sheet__description');
          const odd = index % 2 === 0;
          const tl = gsap.timeline({ scrollTrigger: {
            trigger: sheet, start: 'top 95%', end: 'top 30%', scrub: 1.5, invalidateOnRefresh: true
          } });
          tl.fromTo(image, { clipPath: odd ? 'inset(48% 48% 48% 48%)' : 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: 1 }, 0)
            .fromTo(photo, { scale: 1.13 }, { scale: 1, ease: 'none', duration: 1 }, 0)
            .fromTo(title, { yPercent: 100 }, { yPercent: 0, ease: 'none', duration: .7 }, .08)
            .fromTo(description, { clipPath: 'inset(0 100% 0 0)' },
              { clipPath: 'inset(0 0% 0 0)', ease: 'none', duration: .7 }, .25);
          revealStageValues(tl, sheet, .15);
          if (index > 0 && window.matchMedia('(min-width: 901px) and (min-height: 760px)').matches) {
            const previous = sheets[index - 1].querySelector('.infra-sheet__surface');
            gsap.to(previous, { scale: .97, filter: 'brightness(.82)', transformOrigin: 'center top', ease: 'none',
              scrollTrigger: { trigger: sheet, start: 'top bottom', end: 'top 90px', scrub: 1, invalidateOnRefresh: true }
            });
          }
        });
      }, el);
      return () => {
        ctx.revert();
        el.querySelectorAll('[data-stage-value]').forEach(node => { node.textContent = node.dataset.stageValue; });
      };
    });
    return () => {
      alive = false;
      images.forEach(img => img.removeEventListener('load', refresh));
      media.revert();
    };
  }, []);

  return <section ref={root} id="infrastructure" className="section infra-sheet-page" data-header-theme="light" aria-labelledby="infra-story-title">
    <div className="infra-overview-band">
    <div className="container infra-sheet-page__overview">
      <header className="infra-sheet-page__intro">
        <h1 id="infra-story-title"><span className="infra-overview-mask"><span>Multi-stage</span></span>
          <span className="infra-overview-mask"><span className="infra-overview-accent">Production Unit</span></span></h1>
        <p className="infra-overview-mask"><span>Prem Textiles&apos; world-class multi-stage production unit — Spinning, Weaving, Dyeing, Printing,
          Embroidery, Sewing and Warehousing in Karur, India.</span></p>
      </header>
      <ul className="infra-sheet-page__metrics" aria-label="Manufacturing capacity">
        {INFRA_METRICS.map(metric => <Capacity key={metric.label} metric={metric} />)}
      </ul>
    </div>
    </div>
    <div className="infra-sheet-page__stack">
      {INFRA_JOURNEY.map((item, index) => <ManufacturingSheet key={item.no} item={item} index={index} onNavigate={navigate} />)}
      <StageNavigation index={activeStage} onNavigate={navigate} className="infra-stage-nav--paced" />
    </div>
  </section>;
}
