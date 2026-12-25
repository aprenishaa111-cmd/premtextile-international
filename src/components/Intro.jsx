import { Fragment, useEffect, useRef, useState } from 'react';
import { lockBodyScroll, unlockBodyScroll } from '../utils/scrollLock.js';

const NAME_PARTS = (() => {
  let index = 0;
  return 'PREM TEXTILES INTERNATIONAL'.split(' ').map((word) =>
    Array.from(word).map((char) => {
      const item = { char, i: index };
      index += 1;
      return item;
    }),
  );
})();

const WARPS = [150, 240, 320, 400, 480, 560, 640, 720, 800, 880, 960, 1040, 1120, 1200, 1290];
const WEFTS = [120, 210, 300, 390, 480, 570, 660, 750, 830];
const MAX_THREADS = Math.max(WARPS.length, WEFTS.length);
const THREADS = [];

for (let i = 0; i < MAX_THREADS; i += 1) {
  if (WARPS[i] !== undefined) THREADS.push({ d: `M ${WARPS[i]} 0 L ${WARPS[i]} 900`, accent: false });
  if (WEFTS[i] !== undefined) THREADS.push({ d: `M 0 ${WEFTS[i]} L 1440 ${WEFTS[i]}`, accent: false });
}
THREADS.push(
  { d: 'M 460 0 L 460 900', accent: true },
  { d: 'M 720 0 L 720 900', accent: true },
  { d: 'M 0 300 L 1440 300', accent: true },
  { d: 'M 0 690 L 1440 690', accent: true },
);

const TIMING = {
  first: { dockDelay: 2500, travel: 900, pad: 100 },
  replay: { dockDelay: 1850, travel: 900, pad: 100 },
};

export default function Intro({ mode = 'first', getBrandRect, onFinish }) {
  const [phase, setPhase] = useState('enter');
  const logoRef = useRef(null);
  const skipRef = useRef(null);
  const onFinishRef = useRef(onFinish);
  const activeRef = useRef(false);
  onFinishRef.current = onFinish;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onFinishRef.current('reduced');
      return undefined;
    }

    activeRef.current = true;
    lockBodyScroll();

    const timing = mode === 'replay' ? TIMING.replay : TIMING.first;
    const timeouts = [];
    let disposed = false;
    let raf = 0;

    const finish = (reason) => {
      if (disposed) return;
      disposed = true;
      activeRef.current = false;
      timeouts.forEach((id) => clearTimeout(id));
      onFinishRef.current(reason);
    };

    const runDock = () => {
      if (disposed) return;
      const logo = logoRef.current;
      const brandRect = getBrandRect?.();
      setPhase('docking');

      if (logo && brandRect && typeof logo.animate === 'function') {
        const rect = logo.getBoundingClientRect();
        const dx = brandRect.left + brandRect.width / 2 - (rect.left + rect.width / 2);
        const dy = brandRect.top + brandRect.height / 2 - (rect.top + rect.height / 2);
        const scale = brandRect.width / rect.width;

        logo.animate(
          [
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0 },
            {
              transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${scale})`,
              opacity: 1,
              offset: 0.82,
            },
            {
              transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${scale})`,
              opacity: 0,
              offset: 1,
            },
          ],
          {
            duration: timing.travel,
            easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
            fill: 'forwards',
          },
        );
      }
    };

    timeouts.push(setTimeout(runDock, timing.dockDelay));
    timeouts.push(setTimeout(() => finish('auto'), timing.dockDelay + timing.travel + timing.pad));

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        finish('skip');
        return;
      }
      if (event.key === 'Tab') {
        event.preventDefault();
        skipRef.current?.focus({ preventScroll: true });
      }
    };

    document.addEventListener('keydown', onKeyDown);
    raf = requestAnimationFrame(() => skipRef.current?.focus({ preventScroll: true }));

    return () => {
      disposed = true;
      activeRef.current = false;
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKeyDown);
      timeouts.forEach((id) => clearTimeout(id));
      unlockBodyScroll();
    };
  }, [mode, getBrandRect]);

  const handleSkip = () => {
    if (!activeRef.current) return;
    activeRef.current = false;
    onFinishRef.current('skip');
  };

  return (
    <div
      className={`intro intro--${mode} intro--${phase}`}
      role="dialog"
      aria-modal="true"
      aria-label="Prem Textiles International — Mfrs. & Exporters of Home Furnishings, Since 1977"
    >
      <div className="intro__curtain" aria-hidden="true">
        <div className="intro__inner">
          <svg className="intro__threads" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
            {THREADS.map((thread, index) => (
              <path
                key={index}
                d={thread.d}
                pathLength="1"
                className={`intro__thread${thread.accent ? ' intro__thread--accent' : ''}`}
                style={{ '--i': index }}
              />
            ))}
          </svg>

          <div className="intro__text">
            <p className="intro__name">
              {NAME_PARTS.map((letters, wordIndex) => (
                <Fragment key={wordIndex}>
                  {wordIndex > 0 ? <span className="intro__space" aria-hidden="true" /> : null}
                  <span className="intro__word">
                    {letters.map(({ char, i }) => (
                      <span className="intro__ch" style={{ '--i': i }} key={i}>
                        {char}
                      </span>
                    ))}
                  </span>
                </Fragment>
              ))}
            </p>
            <p className="intro__sub">Mfrs. &amp; Exporters of Home Furnishings · Since 1977</p>
          </div>
        </div>
      </div>

      <img
        ref={logoRef}
        className="intro__logo"
        src="/prem_logo_white_transparent.png"
        alt=""
        width="832"
        height="296"
        draggable="false"
      />

      <button ref={skipRef} type="button" className="intro__skip" onClick={handleSkip}>
        Skip intro
      </button>
    </div>
  );
}
