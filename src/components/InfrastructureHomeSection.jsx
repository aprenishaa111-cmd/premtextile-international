import { INFRA_METRICS, INFRA_SHOTS, INFRA_STAGES } from '../data/site.js';
import RisingHeadline from './RisingHeadline.jsx';

const TITLE_LINES = [['Multi-stage'], [{ w: 'Production', em: true }, { w: 'Unit', em: true }]];

export default function Infrastructure() {
  return (
    <section id="infrastructure" className="section infra" data-header-theme="dark" data-rise-scope="infrastructure" aria-labelledby="infra-title">
      <div className="container">
        <header className="infra__head">
          <div className="infra__head-main">
            <p className="eyebrow eyebrow--on-dark rise-meta">
              <span className="eyebrow__num">04</span>
              <span>Infrastructure</span>
            </p>
            <RisingHeadline as="h2" id="infra-title" className="infra__title" lines={TITLE_LINES} />
          </div>

          <p className="infra__lede rise-meta" style={{ '--meta-delay': '400ms' }}>
            Prem Textiles&apos; world-class multi-stage production unit — Spinning, Weaving, Dyeing, Printing,
            Embroidery, Sewing and Warehousing in Karur, India.
          </p>
        </header>

        <ul className="infra__metrics" aria-label="Manufacturing capacity">
          {INFRA_METRICS.map((metric) => (
            <li className="metric" key={metric.label}>
              <p className="metric__figure">
                <span className="metric__value">{metric.value}</span>
                <span className="metric__unit">{metric.unit}</span>
              </p>
              <p className="metric__label">{metric.label}</p>
              <p className="metric__note">{metric.note}</p>
            </li>
          ))}
        </ul>

        <div className="infra__gallery">
          {INFRA_SHOTS.map((shot) => (
            <figure className="infra__shot" key={shot.label}>
              <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" />
              <figcaption>
                <span>{shot.no}</span>
                {shot.label}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="infra__process">
          <div className="infra__process-head">
            <p className="infra__process-kicker">From fibre to dispatch</p>
            <h3 className="infra__process-title">
              Twelve stages. <em>One standard.</em>
            </h3>
          </div>

          <ol className="infra__ledger">
            {INFRA_STAGES.map((stage) => (
              <li className="stage" key={stage.no}>
                <span className="stage__no" aria-hidden="true">
                  {stage.no}
                </span>
                <div className="stage__body">
                  <h4 className="stage__name">{stage.stage}</h4>
                  <p className="stage__text">{stage.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
