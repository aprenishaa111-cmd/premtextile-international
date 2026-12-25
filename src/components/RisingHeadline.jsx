import { Fragment } from 'react';

function flattenLines(lines) {
  return lines
    .map((line) =>
      line
        .map((token) => (typeof token === 'string' ? token : token.w))
        .join(' '),
    )
    .join(' ');
}

/**
 * Editorial headline that splits words into individual characters so they can
 * rise out of a mask when the parent `[data-rise-scope]` gains `.is-rising`.
 */
export default function RisingHeadline({ as: Tag = 'h2', id, lines, className = '', srText }) {
  const plain = srText || flattenLines(lines);
  let charIndex = 0;

  return (
    <Tag id={id} className={`rise-heading ${className}`.trim()}>
      <span className="sr-only">{plain}</span>
      <span className="rise-visual" aria-hidden="true">
        {lines.map((line, lineIndex) => (
          <span className="rise-line" key={lineIndex}>
            {line.map((token, wordIndex) => {
              const text = typeof token === 'string' ? token : token.w;
              const emphasis = typeof token === 'object' && token.em;
              return (
                <Fragment key={wordIndex}>
                  {wordIndex > 0 ? ' ' : null}
                  <span className={`rise-word${emphasis ? ' rise-word--em' : ''}`}>
                    {Array.from(text).map((char, index) => {
                      const delay = charIndex;
                      charIndex += 1;
                      return (
                        <span className="rise-char" style={{ '--d': delay }} key={index}>
                          {char}
                        </span>
                      );
                    })}
                  </span>
                </Fragment>
              );
            })}
          </span>
        ))}
      </span>
    </Tag>
  );
}
