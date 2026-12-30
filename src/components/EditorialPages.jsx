import products from '../data/products.json';
import ProductDetail from './ProductDetail.jsx';
export { ClientelePage, CsrPage, CareersPage } from './SourcePages.jsx';

function PageFrame({ title, image, alt, children }) {
  return (
    <section className="section editorial-page" data-header-theme="light">
      <div className="container">
        <header className="editorial-page__head">
          <h1 className="editorial-page__title">{title}</h1>
        </header>
        {image && <figure className="editorial-page__image"><img src={image} alt={alt} loading="lazy" decoding="async" /></figure>}
        <div className="editorial-page__body">{children}</div>
      </div>
    </section>
  );
}

export function CollectionPage({ category, onEnquire }) {
  const product = products.find((item) => item.id === category);
  if (!product) return <NotFound />;
  return <ProductDetail key={product.id} product={product} products={products} onEnquire={onEnquire} />;
}

export function NotFound() {
  return <PageFrame title="Page not found">
    <p>The requested page could not be found.</p><a className="editorial-page__link" href="/">Return Home</a>
  </PageFrame>;
}
