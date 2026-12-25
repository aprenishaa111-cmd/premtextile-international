import { useEffect, useRef, useState } from 'react';

export default function Intro({ onImagesStart, onEnter }) {
  const [leaving, setLeaving] = useState(false);
  const leavingRef = useRef(false);
  const finishedRef = useRef(false);
  const imagesStartedRef = useRef(false);
  const timers = useRef([]);

  const startImages = () => {
    if (imagesStartedRef.current) return;
    imagesStartedRef.current = true;
    onImagesStart();
  };

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    startImages();
    onEnter();
  };

  const enter = () => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    setLeaving(true);
    timers.current.push(window.setTimeout(startImages, 650));
    timers.current.push(window.setTimeout(finish, 820));
  };

  useEffect(() => {
    const focusables = () => Array.from(document.querySelectorAll('.intro button:not([disabled])'));
    const focusFrame = requestAnimationFrame(() => focusables()[0]?.focus());
    const automatic = window.setTimeout(enter, 1750);
    const hardFallback = window.setTimeout(finish, 3000);
    const onKey = (event) => {
      if (event.key === 'Escape') enter();
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)?.focus(); }
      else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0]?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(focusFrame);
      window.clearTimeout(automatic);
      window.clearTimeout(hardFallback);
      timers.current.forEach(window.clearTimeout);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div className={`intro${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label="Prem Textiles International introduction">
      <div className="intro__frame" aria-hidden="true">
        <img className="intro__frame-panel intro__frame-panel--left" src="/images/site/hero.jpg" alt="" />
        <img className="intro__frame-panel intro__frame-panel--right" src="/images/site/hero.jpg" alt="" />
      </div>
      <div className="intro__mark" aria-hidden="true">
        <img className="intro__logo intro__logo--base" src="/prem_logo_sharp_white.png" alt="" width="832" height="296" />
        {[0, 1, 2, 3, 4].map((slice) => (
          <img key={slice} className={`intro__logo intro__logo--slice intro__logo--slice-${slice + 1}`} src="/prem_logo_sharp_white.png" alt="" width="832" height="296" />
        ))}
      </div>
      <button className="intro__skip" onClick={enter} type="button">Skip</button>
    </div>
  );
}
