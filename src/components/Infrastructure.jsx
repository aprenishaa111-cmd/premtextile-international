import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INFRA_METRICS, INFRA_SHOTS, INFRA_STAGES } from '../data/site.js';
import './infrastructure-story.css';

gsap.registerPlugin(ScrollTrigger);
const clampIndex = (n, length) => Math.max(0, Math.min(length - 1, Math.round(n * (length - 1))));
const stageIndexFor = label => INFRA_STAGES.findIndex(s => s.stage === label);

function Capacity({ metric }) {
  return <li className="infra-story__metric">
    <p className="infra-story__figure"><strong aria-label={metric.value}>
      {Array.from(metric.value).map((char, i) => /\d/.test(char)
        ? <span className="infra-story__digit" aria-hidden="true" key={i}>
          <span className="infra-story__track" data-digit={char} style={{ '--digit': char }}>
            {Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}
          </span>
        </span> : <span aria-hidden="true" key={i}>{char}</span>)}
    </strong>
      <span>{metric.unit}</span></p>
    <h3>{metric.label}</h3><p>{metric.note}</p>
  </li>;
}

function ProcessDetail({ stage }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.infra-story__detail-title', { y: 14, clipPath: 'inset(0 0 85% 0)' }, {
        y: 0, clipPath: 'inset(0 0 0% 0)', duration: .45, ease: 'power3.out', clearProps: 'transform,clipPath'
      });
      gsap.fromTo('.infra-story__detail-copy', { y: 8, filter: 'blur(2px)' }, {
        y: 0, filter: 'blur(0px)', duration: .45, ease: 'power2.out', clearProps: 'transform,filter'
      });
    }, ref);
    return () => ctx.revert();
  }, [stage]);
  return <div className="infra-story__detail" ref={ref}>
    <span className="infra-story__detail-no">{stage.no} / 12</span>
    <h4 className="infra-story__detail-title">{stage.stage}</h4>
    <p className="infra-story__detail-copy">{stage.text}</p>
  </div>;
}

export default function Infrastructure() {
  const root = useRef(null);
  const galleryTrigger = useRef(null);
  const galleryIndex = useRef(0);
  const stageIndex = useRef(0);
  const [shot, setShot] = useState(0);
  const [stage, setStage] = useState(0);
  const selectStage = index => {
    if (index !== stageIndex.current) {
      stageIndex.current = index;
      setStage(index);
    }
  };
  const selectShot = index => {
    if (index !== galleryIndex.current) {
      galleryIndex.current = index;
      setShot(index);
    }
    const stageIndex = stageIndexFor(INFRA_SHOTS[index].label);
    if (stageIndex >= 0) selectStage(stageIndex);
  };

  useLayoutEffect(() => {
    const el = root.current;
    const media = gsap.matchMedia();
    const images = [...el.querySelectorAll('img')];
    let alive = true;
    const refresh = () => { if (alive) ScrollTrigger.refresh(); };
    images.forEach(img => img.addEventListener('load', refresh));
    document.fonts?.ready.then(refresh);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        el.querySelectorAll('.infra-story__figure strong').forEach(number => {
          if (number.getBoundingClientRect().top < window.innerHeight) return;
          const tracks = [...number.querySelectorAll('.infra-story__track')];
          gsap.fromTo(tracks, { yPercent: 0 }, {
            yPercent: i => -10 * Number(tracks[i].dataset.digit),
            duration: 1, stagger: .035, ease: 'power3.out',
            scrollTrigger: { trigger: number, start: 'top 92%', once: true }
          });
        });
        const cards = [...el.querySelectorAll('.infra-story__shot')];
        const gallery = el.querySelector('.infra-story__gallery');
        gsap.fromTo(cards, {
          x: i => (i < 2 ? -1 : 1) * window.innerWidth,
          clipPath: i => i < 2 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)'
        }, {
          x: 0, clipPath: 'inset(0 0% 0 0%)', stagger: .06, ease: 'none',
          scrollTrigger: { trigger: gallery, start: 'top bottom', end: 'top 28%', scrub: 1, invalidateOnRefresh: true }
        });
        cards.forEach(card => {
          gsap.fromTo(card.querySelector('img'), { scale: 1.12, yPercent: -2 }, {
            scale: 1.025, yPercent: 2, ease: 'none',
            scrollTrigger: { trigger: gallery, start: 'top bottom', end: 'bottom top', scrub: true }
          });
        });
      }, el);
      return () => ctx.revert();
    });
    media.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const gallery = el.querySelector('.infra-story__gallery');
        const track = gallery.querySelector('.infra-story__shots');
        const widths = i => Array.from({ length: 4 }, (_, j) => j === i ? '4.5fr' : '1fr').join(' ');
        const tl = gsap.timeline({
          scrollTrigger: { trigger: gallery, start: 'top 105px', end: '+=150%', pin: true, scrub: 1, invalidateOnRefresh: true },
          onUpdate() {
            const index = clampIndex(this.progress(), 4);
            if (index !== galleryIndex.current) {
              galleryIndex.current = index;
              setShot(index);
              const next = stageIndexFor(INFRA_SHOTS[index].label);
              if (next >= 0) { stageIndex.current = next; setStage(next); }
            }
          }
        });
        gsap.set(track, { gridTemplateColumns: widths(0) });
        for (let i = 1; i < 4; i++) {
          tl.to(track, { gridTemplateColumns: widths(i), duration: 1, ease: 'none' });
        }
        galleryTrigger.current = tl.scrollTrigger;
      }, el);
      return () => { galleryTrigger.current = null; ctx.revert(); };
    });
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const list = el.querySelector('.infra-story__stage-list');
        ScrollTrigger.create({
          trigger: list, start: 'top center', end: 'bottom center',
          onUpdate(self) {
            const index = clampIndex(self.progress, INFRA_STAGES.length);
            if (index !== stageIndex.current) { stageIndex.current = index; setStage(index); }
          }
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

  const openShot = index => {
    const trigger = galleryTrigger.current;
    if (trigger) {
      const top = trigger.start + (trigger.end - trigger.start) * index / 3;
      window.scrollTo({ top, behavior: 'smooth' });
    } else selectShot(index);
  };
  return <section id="infrastructure" ref={root} className="section infra infra-story" data-header-theme="dark" aria-labelledby="infra-story-title">
    <div className="container">
      <header className="infra-story__head">
        <div><p>Infrastructure</p><h1 id="infra-story-title">Multi-stage Production Unit</h1></div>
        <p>Prem Textiles&apos; world-class multi-stage production unit — Spinning, Weaving, Dyeing, Printing,
          Embroidery, Sewing and Warehousing in Karur, India.</p>
      </header>
      <ul className="infra-story__metrics" aria-label="Manufacturing capacity">
        {INFRA_METRICS.map(metric => <Capacity key={metric.label} metric={metric} />)}
      </ul>
      <div className="infra-story__gallery">
        <div className="infra-story__shots">
          {INFRA_SHOTS.map((item, i) => <figure className={'infra-story__shot' + (shot === i ? ' is-selected' : '')} key={item.label}>
            <button type="button" aria-pressed={shot === i} onClick={() => openShot(i)}>
              <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
              <span className="infra-story__caption"><small>{item.no}</small>{item.label}</span>
            </button>
          </figure>)}
        </div>
      </div>
      <section className="infra-story__process" aria-labelledby="infra-process-title">
        <header><p>From fibre to dispatch</p><h2 id="infra-process-title">Twelve stages. One standard.</h2></header>
        <div className="infra-story__explorer">
          <ol className="infra-story__stage-list">{INFRA_STAGES.map((item, i) => <li key={item.no}>
            <button type="button" aria-current={stage === i ? 'step' : undefined} onClick={() => selectStage(i)}>
              <span>{item.no}</span>{item.stage}
            </button>
          </li>)}</ol>
          <ProcessDetail stage={INFRA_STAGES[stage]} />
        </div>
      </section>
    </div>
  </section>;
}
