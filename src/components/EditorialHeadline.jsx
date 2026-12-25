import { Fragment, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const getText = (token) => typeof token === 'string' ? token : token.w;
const renderWord = (text, emphasis, key) => {
  const Tag = emphasis ? 'em' : 'span';
  return <Tag className={`headline-word${emphasis ? ' headline-em' : ''}`} key={key}>{Array.from(text).map((letter, index) => <span className="headline-char" key={`${index}-${letter}`}>{letter}</span>)}</Tag>;
};

export default function EditorialHeadline({ as: Tag = 'h2', id, lines, className = '', srText }) {
  const rootRef = useRef(null);
  const plain = srText || lines.map((line) => line.map(getText).join(' ')).join(' ');

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;
    const context = gsap.context(() => {
      const trigger = { trigger: root, start: 'top 84%', once: true };
      if (className.includes('infra')) {
        gsap.fromTo(root.querySelectorAll('.headline-line'),
          { clipPath: 'inset(100% 0 -15% 0)', y: 8 },
          { clipPath: 'inset(-15% 0 -15% 0)', y: 0, duration: .7, stagger: .14, ease: 'power3.out', scrollTrigger: trigger });
      } else if (className.includes('products')) {
        gsap.fromTo(root.querySelectorAll('.headline-word'),
          { yPercent: 55, filter: 'blur(2px)', opacity: .55 },
          { yPercent: 0, filter: 'blur(0px)', opacity: 1, duration: .6, stagger: .08, ease: 'power2.out', scrollTrigger: trigger });
      } else {
        gsap.from(root.querySelectorAll('.headline-char'), {
          opacity: 0, y: 12, duration: .42, stagger: .018, ease: 'power2.out', scrollTrigger: trigger
        });
      }
    }, root);
    return () => context.revert();
  }, [className]);

  return (
    <Tag ref={rootRef} id={id} className={`editorial-heading ${className}`.trim()}>
      <span className="sr-only">{plain}</span>
      <span className="headline-visual" aria-hidden="true">
        {lines.map((line, lineIndex) => (
          <span className="headline-line" key={lineIndex}>
            {line.map((token, wordIndex) => {
              const text = getText(token);
              const emphasis = typeof token === 'object' && token.em;
              return (
                <Fragment key={wordIndex}>
                  {wordIndex > 0 ? ' ' : null}
                  {renderWord(text, emphasis, wordIndex)}
                </Fragment>
              );
            })}
          </span>
        ))}
      </span>
    </Tag>
  );
}
