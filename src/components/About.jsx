import { MARKETS } from '../data/site.js';
import RisingHeadline from './RisingHeadline.jsx';

const TITLE_LINES = [
  ["India's", 'Premier'],
  [{ w: 'Home', em: true }, { w: 'Textile', em: true }, { w: 'Manufacturer', em: true }],
];

export default function About() {
  return (
    <section id="about" className="section about" data-header-theme="light" data-rise-scope="about" aria-labelledby="about-title">
      <div className="container">
        <div className="about__grid">
          <div className="about__head">
            <p className="eyebrow rise-meta">
              <span className="eyebrow__num">01</span>
              <span>Our Story</span>
            </p>
            <RisingHeadline as="h2" id="about-title" className="about__title" lines={TITLE_LINES} />
          </div>

          <figure className="about__figure rise-meta" style={{ '--meta-delay': '360ms' }}>
            <div className="about__figure-main">
              <img
                src="/images/site/weaving.jpg"
                alt="Rows of weaving machines on the Prem Textiles production floor in Karur"
                width="1080"
                height="758"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="about__figure-inset">
              <img
                src="/images/cotton-fold.jpg"
                alt="Soft folds of cotton linen, close up"
                width="800"
                height="1189"
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption>
              <span>Weaving floor</span>
              <span>Karur, India</span>
            </figcaption>
          </figure>

          <div className="about__editorial">
            <blockquote className="about__quote rise-meta">
              “Demand Excellence? <em>Choose Prem Textiles.</em>”
            </blockquote>

            <div className="about__copy">
              <p className="about__lead">
                Prem Textiles International is part of the Prem Group of Companies, a reputed name in home
                furnishings since 1977. The company was founded by Mr. V. Veerappan and operates with the support
                of an experienced and professional management team. It has a strong reputation for delivering
                high-quality textile products while maintaining ethical and sustainable practices.
              </p>
              <p>
                With decades of industry expertise, we at Prem Textiles International are proud to be part of the
                Prem Group of Companies. Based in Karur, India—the heart of home textiles—we serve clients across the
                America, Europe, Australia, Japan, and more. Our success lies in our commitment to quality, skilled
                craftsmanship, modern technology, and timely delivery.
              </p>
              <p className="about__blend">
                <span className="about__blend-label">Our diverse fabric blends</span>
                Prem Textiles International specializes in various fabric blends to meet diverse customer
                preferences and needs.
              </p>
            </div>
          </div>

          <div className="about__reach">
            <div className="about__reach-intro">
              <p className="eyebrow">
                <span className="eyebrow__num">02</span>
                <span>Global Reach</span>
              </p>
              <h3 className="about__reach-title">Trusted by Clients Across the Globe</h3>
              <p className="about__reach-copy">
                Prem Textiles International partners with retailers, importers, and home furnishing brands across
                established global markets, delivering reliable quality from Karur to the world.
              </p>
              <p className="about__reach-stat">
                <strong>15+</strong>
                <span>active markets</span>
              </p>
            </div>

            <ul className="reach-list" aria-label="Export markets">
              {MARKETS.map(([code, name]) => (
                <li className="reach-list__item" key={code}>
                  <span className="reach-list__code">{code}</span>
                  <span className="reach-list__name">{name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
