import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import products from '../data/products.json';
import { lockBodyScroll, unlockBodyScroll } from '../utils/scrollLock.js';
import BlobButton from './BlobButton.jsx';
import './product-slider.css';

const pad = (value) => String(value).padStart(2, '0');
const BASE = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
const resolve = (src) => (/^(https?:)?\/\//.test(src) || src.startsWith('/') ? src : `${BASE}${src}`);
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const TILT_REST = { rx: 0, ry: 0, lift: 18 };

export default function ProductSlider3D({ items = products, onEnquire }) {
  const total = items.length;
  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState(0);
  const [inspectOpen, setInspectOpen] = useState(false);
  const [tilt, setTilt] = useState(TILT_REST);

  const regionRef = useRef(null);
  const stageRef = useRef(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const returnFocusRef = useRef(null);
  const wasInspectOpenRef = useRef(false);
  const startXRef = useRef(null);
  const swipedRef = useRef(false);
  const dragValueRef = useRef(0);

  const idPrefix = useId();
  const titleId = `${idPrefix}-inspect-title`;
  const descId = `${idPrefix}-inspect-desc`;

  const activeIndex = total ? ((active % total) + total) % total : 0;
  const activeItem = total ? items[activeIndex] : null;

  const go = (step) => setActive((index) => (index + step + total) % total);

  const openInspect = () => {
    if (!activeItem) return;
    returnFocusRef.current = regionRef.current;
    setTilt(TILT_REST);
    setInspectOpen(true);
  };

  const closeInspect = useCallback(() => setInspectOpen(false), []);

  // Horizontal trackpad swipe only; vertical page scrolling is never hijacked.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || total < 2) return undefined;

    let locked = false;
    let sum = 0;
    let last = 0;
    let timer;

    const onWheel = (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      clearTimeout(timer);
      timer = setTimeout(() => {
        locked = false;
        sum = 0;
        last = 0;
      }, 120);
      const size = Math.abs(event.deltaX);
      if (locked && size > 8 && size > last * 2) {
        locked = false;
        sum = 0;
      }
      last = size;
      if (locked) return;
      sum += event.deltaX;
      if (Math.abs(sum) < 8) return;
      locked = true;
      setActive((index) => (index + Math.sign(sum) + total) % total);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      clearTimeout(timer);
    };
  }, [total]);

  // Scroll lock, initial focus and a simple focus loop while the inspection is open.
  useEffect(() => {
    if (!inspectOpen) return undefined;

    lockBodyScroll();
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeInspect();
        return;
      }
      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusables = Array.from(
        dialog.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'),
      ).filter((element) => element.getClientRects().length > 0);

      if (!focusables.length) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const current = document.activeElement;

      if (event.shiftKey) {
        if (current === first || !focusables.includes(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last || !focusables.includes(current)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      unlockBodyScroll();
    };
  }, [inspectOpen, closeInspect]);

  // Return focus to the carousel once the dialog closes (unless we are navigating away).
  useEffect(() => {
    if (inspectOpen) {
      wasInspectOpenRef.current = true;
      return undefined;
    }
    if (!wasInspectOpenRef.current) return undefined;
    wasInspectOpenRef.current = false;
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    if (!target || !target.isConnected) return undefined;
    const frame = requestAnimationFrame(() => target.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [inspectOpen]);

  if (!total) return null;

  const start = (x) => {
    startXRef.current = x;
    swipedRef.current = false;
  };

  const move = (x) => {
    if (startXRef.current === null) return;
    const dx = x - startXRef.current;
    const card = stageRef.current?.querySelector('.ps3d-card');
    const cardWidth = card?.offsetWidth || 1;
    if (Math.abs(dx) > 5) swipedRef.current = true;
    const next = Math.max(-1, Math.min(1, (dx * 2) / (cardWidth * 0.58)));
    dragValueRef.current = next;
    setDrag(next);
  };

  const end = () => {
    if (startXRef.current === null) return;
    startXRef.current = null;
    const value = dragValueRef.current;
    dragValueRef.current = 0;
    setDrag(0);
    if (Math.abs(value) > 0.06) {
      setActive((index) => (index + (value < 0 ? 1 : -1) + total) % total);
    }
  };

  const handleImageError = (event, item) => {
    const img = event.currentTarget;
    if (img.dataset.retried !== '1' && item.remote) {
      img.dataset.retried = '1';
      img.src = resolve(item.remote);
      return;
    }
    // Never leave a broken-image glyph on the swatch.
    img.style.visibility = 'hidden';
  };

  const handleEnquire = (event, item) => {
    if (!onEnquire) {
      setInspectOpen(false);
      return;
    }
    event.preventDefault();
    returnFocusRef.current = null;
    setInspectOpen(false);
    onEnquire(item.name);
  };

  const handleTilt = (event) => {
    if (prefersReducedMotion()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 12, ry: px * 14, lift: 30 });
  };

  const resetTilt = () => setTilt(TILT_REST);

  return (
    <div
      ref={regionRef}
      className="ps3d"
      role="region"
      aria-roledescription="carousel"
      aria-label="Products"
      tabIndex={0}
      inert={inspectOpen ? true : undefined}
      onKeyDown={(event) => {
        const fromRegion = event.target === event.currentTarget;
        const fromStage =
          event.target instanceof Element && Boolean(event.target.closest('.ps3d-stage'));
        if (!fromRegion && !fromStage) return;

        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          go(-1);
          return;
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          go(1);
          return;
        }
        if (!fromRegion) return;
        if (event.key === 'Home') {
          event.preventDefault();
          setActive(0);
          return;
        }
        if (event.key === 'End') {
          event.preventDefault();
          setActive(total - 1);
          return;
        }
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openInspect();
        }
      }}
    >
      <div className="ps3d-bar">
        <p className="ps3d-bar__hint">
          Drag to explore <span aria-hidden="true">·</span> Select again to inspect
        </p>
        <p className="ps3d-counter" aria-hidden="true">
          <span className="ps3d-counter__now">{pad(activeIndex + 1)}</span>
          <span className="ps3d-counter__slash"> / </span>
          <span>{pad(total)}</span>
        </p>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          Collection {activeIndex + 1} of {total}: {activeItem?.name}
        </p>
      </div>

      <div className="ps3d-viewport">
        <div
          className="ps3d-stage"
          ref={stageRef}
          data-dragging={drag !== 0 ? 'true' : 'false'}
          onDragStart={(event) => event.preventDefault()}
          onTouchStart={(event) => start(event.touches[0].clientX)}
          onTouchMove={(event) => move(event.touches[0].clientX)}
          onTouchEnd={end}
          onTouchCancel={end}
          onMouseDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            regionRef.current?.focus({ preventScroll: true });
            start(event.clientX);
          }}
          onMouseMove={(event) => {
            if (event.buttons === 0) {
              end();
              return;
            }
            move(event.clientX);
          }}
          onMouseUp={end}
          onMouseLeave={end}
        >
          {items.map((item, index) => {
            let offset = (index - activeIndex + total) % total;
            if (offset > total / 2) offset -= total;
            const position = offset + drag;
            const distance = Math.abs(position);
            const isActive = offset === 0;
            const hidden = distance > 2.5;

            return (
              <button
                type="button"
                key={item.id || item.src}
                className="ps3d-card"
                tabIndex={-1}
                data-active={isActive ? 'true' : 'false'}
                data-hidden={hidden ? 'true' : 'false'}
                inert={hidden ? true : undefined}
                aria-label={isActive ? `Inspect ${item.name}` : `Bring ${item.name} to centre`}
                style={{
                  '--o': String(position),
                  '--d': String(distance),
                  '--r': String(Math.max(-1, Math.min(1, position))),
                  zIndex: Math.round(total - distance),
                }}
                onClick={() => {
                  if (swipedRef.current) return;
                  if (isActive) openInspect();
                  else setActive(index);
                }}
              >
                <img
                  src={resolve(item.src)}
                  alt={item.alt || item.name}
                  draggable="false"
                  decoding="async"
                  onError={(event) => handleImageError(event, item)}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="ps3d-caption">
        <div className="ps3d-caption__main" key={`${activeItem.id || activeIndex}-main`}>
          <span className="ps3d-caption__num" aria-hidden="true">
            {activeItem.num}
          </span>
          <div>
            <h3 className="ps3d-caption__name">{activeItem.name}</h3>
            <p className="ps3d-caption__meta">{activeItem.meta}</p>
          </div>
        </div>

        <div className="ps3d-caption__detail" key={`${activeItem.id || activeIndex}-detail`}>
          <p className="ps3d-caption__items">{activeItem.items.join(' · ')}</p>
          <a href="#contact" className="ps3d-enquire" onClick={(event) => handleEnquire(event, activeItem)}>
            Enquire<span className="sr-only"> about {activeItem.name}</span> <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      {inspectOpen && activeItem
        ? createPortal(
            <div
              className="ps3d-inspect"
              role="presentation"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) closeInspect();
              }}
            >
              <div
                ref={dialogRef}
                className="ps3d-inspect__dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={descId}
              >
                <div className="ps3d-inspect__top">
                  <button ref={closeRef} type="button" className="ps3d-inspect__close" onClick={closeInspect}>
                    Close <span aria-hidden="true">×</span>
                  </button>
                </div>

                <div className="ps3d-inspect__grid">
                  <div
                    className="ps3d-inspect__stage"
                    onPointerMove={handleTilt}
                    onPointerLeave={resetTilt}
                  >
                    <figure
                      className="ps3d-inspect__swatch"
                      style={{
                        '--rx': `${tilt.rx.toFixed(2)}deg`,
                        '--ry': `${tilt.ry.toFixed(2)}deg`,
                        '--lift': `${tilt.lift.toFixed(2)}px`,
                      }}
                    >
                      <img
                        key={activeItem.id || activeItem.src}
                        src={resolve(activeItem.src)}
                        alt={activeItem.alt || activeItem.name}
                        draggable="false"
                        decoding="async"
                        onError={(event) => handleImageError(event, activeItem)}
                      />
                    </figure>
                    <p className="ps3d-inspect__hint" aria-hidden="true">
                      Move pointer over swatch to tilt
                    </p>
                  </div>

                  <div className="ps3d-inspect__copy">
                    <p className="ps3d-inspect__eyebrow">
                      Collection {activeItem.num} / {pad(total)}
                    </p>
                    <h2 id={titleId} className="ps3d-inspect__title">
                      {activeItem.name}
                    </h2>
                    <p className="ps3d-inspect__meta">{activeItem.meta}</p>

                    <div className="ps3d-inspect__spec">
                      <p className="ps3d-inspect__label">Range</p>
                      <p id={descId} className="ps3d-inspect__items">
                        {activeItem.items.join(' · ')}
                      </p>
                    </div>

                    <BlobButton
                      href="#contact"
                      className="ps3d-inspect__cta"
                      onClick={(event) => handleEnquire(event, activeItem)}
                    >
                      Enquire<span className="sr-only"> about {activeItem.name}</span>{' '}
                      <span aria-hidden="true">→</span>
                    </BlobButton>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}