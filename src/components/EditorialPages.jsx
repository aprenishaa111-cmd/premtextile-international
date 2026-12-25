import { useState } from 'react';
import products from '../data/products.json';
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
  return <CollectionDetails key={product.id} product={product} onEnquire={onEnquire} />;
}

function CollectionDetails({ product, onEnquire }) {
  const [selected, setSelected] = useState(null);
  return <PageFrame title={product.name} image={'/' + product.src} alt={product.alt}>
    <h2>{product.meta}</h2>
    <ul className="editorial-page__markets" aria-label={product.name + ' items'}>
      {product.items.map((item) => <li key={item}>
        <button type="button" className="collection-item" aria-pressed={selected === item}
          onClick={() => setSelected(item)}>{item}</button>
      </li>)}
    </ul>
    <div className="collection-selection" aria-live="polite" aria-atomic="true">
      {selected && <span key={selected}>{selected}</span>}
    </div>
    <div className="collection-actions">
      <button className="btn collection-enquire" onClick={() => onEnquire(selected ? `${product.name} — ${selected}` : product.name)}>
        <span>Enquire about {product.name}</span>
      </button>
      <a className="editorial-page__link collection-all" href="/products">
        <span>All Products</span><span aria-hidden="true" className="collection-all__arrow">→</span>
      </a>
    </div>
  </PageFrame>;
}

export function NotFound() {
  return <PageFrame title="Page not found">
    <p>The requested page could not be found.</p><a className="editorial-page__link" href="/">Return Home</a>
  </PageFrame>;
}
