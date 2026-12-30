import products from '../data/products.json';
import ProductScrollSequence from './ProductScrollSequence.jsx';
import HomeProductShowcase from './HomeProductShowcase.jsx';
import EditorialHeadline from './EditorialHeadline.jsx';
import ActionButton from './ActionButton.jsx';
import HomeBespoke from './HomeBespoke.jsx';

const TITLE_LINES = [
  ['Explore', 'Our'],
  [{ w: 'Exquisite', em: true }, 'Collection'],
  ['of', 'Home', 'Textiles'],
];

export default function Products({ onBespoke, detailScroll = false }) {
  return (
    <section id="products" className="section products" data-header-theme="light" aria-labelledby="products-title">
      {!detailScroll ? <HomeProductShowcase items={products} /> : <>
      <div className="container">
        <header className="products__head">
          <div className="products__head-main">
            <p className="eyebrow">
              <span className="eyebrow__num">03</span>
              <span>Products</span>
            </p>
            <EditorialHeadline as="h2" id="products-title" className="products__title" lines={TITLE_LINES} />
          </div>

          <div className="products__aside">
            <p className="products__count">
              <strong>08</strong>
              <span>Collections</span>
            </p>
            <p className="products__note">
              Prem Textiles International specializes in various fabric blends to meet diverse customer
              preferences and needs.
            </p>
          </div>
        </header>

        <ProductScrollSequence items={products} />
      </div>
      </>}

      {!detailScroll ? <HomeBespoke onBespoke={onBespoke} /> : <div className="container">
        <aside className="bespoke reveal-on-scroll motion-card" aria-labelledby="bespoke-title">
          <div className="bespoke__copy">
            <p className="bespoke__eyebrow">Bespoke Manufacturing</p>
            <h3 className="bespoke__title" id="bespoke-title">
              Custom Orders &amp; <em>Private Label</em>
            </h3>
            <p className="bespoke__text">
              We offer bespoke manufacturing for private label brands and custom design requirements. Our in-house
              design team works with you to create unique products tailored to your specifications.
            </p>
          </div>
          <ActionButton className="bespoke__btn" onClick={onBespoke}>
            Request a Quote
          </ActionButton>
        </aside>
      </div>}
    </section>
  );
}
