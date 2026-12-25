import { CSR_PILLARS } from '../data/site.js';
import EditorialHeadline from './EditorialHeadline.jsx';

const TITLE_LINES = [
  ['Our', 'Quality,', 'Innovation,'],
  [{ w: 'Sustainability.', em: true }],
];

export default function Sustainability() {
  return (
    <section id="sustainability" className="section sustain" data-header-theme="light" aria-labelledby="sustain-title">
      <div className="container">
        <header className="sustain__head">
          <p className="eyebrow eyebrow--on-sage">
            <span className="eyebrow__num">06</span>
            <span>Responsibility</span>
          </p>
          <EditorialHeadline as="h2" id="sustain-title" className="sustain__title" lines={TITLE_LINES} />
        </header>

        <div className="sustain__panels">
            <article className="sustain__panel sustain__panel--vision reveal-on-scroll motion-card">
            <p className="sustain__label">Quality · Innovation · Sustainability</p>
            <p className="sustain__lead">
              At Prem Textiles International, quality is at the core of every product we make. We embrace
              innovation to deliver fresh, functional designs backed by advanced technology. Our commitment to
              sustainability ensures environmentally conscious and ethically responsible practices throughout our
              process.
            </p>
          </article>

            <article className="sustain__panel sustain__panel--csr reveal-on-scroll motion-card">
            <p className="sustain__label">Corporate Social Responsibility</p>
            <p>
              As part of our Corporate Social Responsibility, we run a charitable trust named “ANNAI ANGAMMAL
              ARAKATTALAI”, dedicated to uplifting underprivileged communities. Through this trust, children from
              below the poverty line are sponsored for their school and college education. We actively support
              self-help groups, cottage industries, and village cooperative societies by creating sustainable job
              opportunities.
            </p>
          </article>

            <article className="sustain__panel sustain__panel--detail reveal-on-scroll motion-card">
            <div className="sustain__detail-copy">
              <p>
                Our CSR initiatives also include organizing medical camps, providing donations and support to
                elderly people and orphanages, distributing medicine kits to employees, and supplying free books to
                children to encourage education. During the COVID-19 pandemic, we extended our support by providing
                a community hall for public use and emergency needs.
              </p>

              <ul className="pillars">
                {CSR_PILLARS.map((pillar, index) => (
                  <li className="pillars__item" key={pillar}>
                    <span className="pillars__num" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="pillars__text">{pillar}</span>
                  </li>
                ))}
              </ul>
            </div>

            <figure className="sustain__figure">
              <img
                src="/images/site/csr-eco.jpg"
                alt="An olive linen garment with a green recycling emblem"
                width="900"
                height="675"
                loading="lazy"
                decoding="async"
              />
              <figcaption>Sustainable Energy Generation: Solar &amp; Wind Power</figcaption>
            </figure>
          </article>
        </div>
      </div>
    </section>
  );
}
