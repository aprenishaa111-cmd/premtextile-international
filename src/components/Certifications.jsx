import { CERTIFICATIONS } from '../data/site.js';
import EditorialHeadline from './EditorialHeadline.jsx';

export default function Certifications() {
  return (
    <section id="certifications" className="section certs" data-header-theme="light" aria-labelledby="certs-title">
      <div className="container">
        <div className="certs__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__num">05</span>
              <span>Quality &amp; Compliance</span>
            </p>
            <EditorialHeadline as="h2" id="certs-title" className="certs__title" lines={[['Certifications']]} />
          </div>
          <p className="certs__note">
            Certification marks as published by Prem Textiles International.
          </p>
        </div>

        <ul className="certs__grid" aria-label="Certification marks">
          {CERTIFICATIONS.map((item) => (
            <li className="certs__cell reveal-on-scroll motion-card" key={item.src}>
              <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
