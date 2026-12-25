import { CERTIFICATIONS } from '../data/site.js';
import RisingHeadline from './RisingHeadline.jsx';

export default function Certifications() {
  return (
    <section id="certifications" className="section certs" data-header-theme="light" data-rise-scope="certifications" aria-labelledby="certs-title">
      <div className="container">
        <div className="certs__head">
          <div>
            <p className="eyebrow rise-meta">
              <span className="eyebrow__num">05</span>
              <span>Quality &amp; Compliance</span>
            </p>
            <RisingHeadline as="h2" id="certs-title" className="certs__title" lines={[['Certifications']]} />
          </div>
          <p className="certs__note rise-meta">
            Certification marks as published by Prem Textiles International.
          </p>
        </div>

        <ul className="certs__grid" aria-label="Certification marks">
          {CERTIFICATIONS.map((item) => (
            <li className="certs__cell" key={item.src}>
              <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
