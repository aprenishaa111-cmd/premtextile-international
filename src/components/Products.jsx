import products from '../data/products.json';
import ProductSlider3D from './ProductSlider3D.jsx';
import RisingHeadline from './RisingHeadline.jsx';
import BlobButton from './BlobButton.jsx';

const TITLE_LINES = [
  ['Explore', 'Our'],
  [{ w: 'Exquisite', em: true }, 'Collection'],
  ['of', 'Home', 'Textiles'],
];

export default function Products({ onEnquire, onBespoke }) {
  return (
    <section id="products" className="section products" data-header-theme="light" data-rise-scope="products" aria-labelledby="products-title">
      <div className="container">
        <header className="products__head">
          <div className="products__head-main">
            <p className="eyebrow rise-meta">
              <span className="eyebrow__num">03</span>
              <span>Products</span>
            </p>
            <RisingHeadline as="h2" id="products-title" className="products__title" lines={TITLE_LINES} />
          </div>

          <div className="products__aside rise-meta" style={{ '--meta-delay': '380ms' }}>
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

        <ProductSlider3D items={products} onEnquire={onEnquire} />

        <aside className="bespoke" aria-labelledby="bespoke-title">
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
          <BlobButton className="bespoke__btn" onClick={onBespoke}>
            Request a Quote <span aria-hidden="true">→</span>
          </BlobButton>
        </aside>
      </div>
    </section>
  );
}