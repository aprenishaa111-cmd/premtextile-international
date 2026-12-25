import RisingHeadline from './RisingHeadline.jsx';

const TITLE_LINES = [
  ['Experience', { w: 'the', em: true }, { w: 'tradition', em: true }, { w: 'of', em: true }, { w: 'excellence', em: true }],
  ['in', 'home', 'textile,', 'established', 'in', '1977'],
];

export default function Hero({ onNavigate }) {
  const go = (event, id) => {
    event.preventDefault();
    onNavigate(id);
  };

  return (
    <section id="home" className="hero" data-header-theme="dark" data-rise-scope="home" aria-labelledby="home-title">
      <div className="hero__media" aria-hidden="true">
        <img
          src="/images/site/hero.jpg"
          alt=""
          width="1920"
          height="1080"
          fetchPriority="high"
          decoding="async"
        />
      </div>
      <div className="hero__scrim" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__copy">
          <RisingHeadline as="h1" id="home-title" className="hero__title" lines={TITLE_LINES} />

          <p className="hero__lede rise-meta" style={{ '--meta-delay': '520ms' }}>
            Prem Textiles International is part of the Prem Group of Companies, a reputed name in home
            furnishings since 1977.
          </p>

          <div className="hero__actions rise-meta" style={{ '--meta-delay': '640ms' }}>
            <a href="#products" className="btn hero__cta" onClick={(event) => go(event, 'products')}>
              <span className="btn__label">
                Products <span aria-hidden="true">→</span>
              </span>
              <span className="btn__inner" aria-hidden="true">
                <span className="btn__blobs">
                  <span className="btn__blob" />
                  <span className="btn__blob" />
                  <span className="btn__blob" />
                  <span className="btn__blob" />
                </span>
              </span>
            </a>
            <a href="#about" className="link-underline hero__story" onClick={(event) => go(event, 'about')}>
              Our Story <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className="hero__aside" aria-hidden="true">
          <p className="hero__est">
            <span>Established</span>
            <strong>1977</strong>
          </p>
          <span className="hero__scroll">
            <span>Scroll</span>
            <i />
          </span>
        </div>
      </div>
    </section>
  );
}