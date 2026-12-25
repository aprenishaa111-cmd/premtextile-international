import { COMPANY, PRODUCTS } from '../data/site.js';

const FOOTER_LINKS = [
  { label: 'Home', id: 'home' },
  { label: 'About Us', id: 'about' },
  { label: 'Products', id: 'products' },
  { label: 'Infrastructure', id: 'infrastructure' },
  { label: 'Certifications', id: 'certifications' },
  { label: 'Sustainability', id: 'sustainability' },
  { label: 'Contact', id: 'contact' },
];

export default function Footer({ onNavigate, onEnquire }) {
  const handleLink = (event, id) => {
    event.preventDefault();
    onNavigate(id);
  };

  return (
    <footer className="site-footer" data-header-theme="dark">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <a
              href="#home"
              className="footer__brand-link"
              aria-label="Prem Textiles International — home"
              onClick={(event) => handleLink(event, 'home')}
            >
              <img
                src="/prem_logo_white_transparent.png"
                alt="Prem Textiles International"
                width="832"
                height="296"
                loading="lazy"
              />
            </a>
            <p className="footer__descriptor">Mfrs. &amp; Exporters of Home Furnishings · Since 1977</p>
            <p className="footer__blurb">
              Part of the Prem Group of Companies — a reputed name in home furnishings since 1977. Crafting
              excellence through every thread.
            </p>
          </div>

          <nav className="footer__col" aria-label="Footer quick links">
            <p className="footer__heading">Quick Links</p>
            <ul className="footer__links">
              {FOOTER_LINKS.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`} onClick={(event) => handleLink(event, link.id)}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer__col" aria-label="Footer collections">
            <p className="footer__heading">Collections</p>
            <ul className="footer__links">
              {PRODUCTS.map((product) => (
                <li key={product.id}>
                  <a
                    href="#contact"
                    onClick={(event) => {
                      event.preventDefault();
                      onEnquire(product.name);
                    }}
                  >
                    {product.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__col footer__reach">
            <p className="footer__heading">Reach Us</p>
            <address className="footer__address">
              <p>
                <span className="footer__pin">Head Office (Unit-1)</span>
                #32, Ramakrishnapuram East, Karur – 639 001, India
              </p>
              <p>
                <span className="footer__pin">Unit-2</span>
                B5, C-17 Thalapatty, Manalmedu, Karur (Tk), Karur – 639 003, India
              </p>
              <p>
                <span className="footer__pin">Telephone</span>
                <a href="tel:+914324231986">+91 4324 231986</a> /{' '}
                <a href="tel:+914324232232">+91 4324 232232</a>
              </p>
              <p>
                <span className="footer__pin">Email</span>
                <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              </p>
            </address>
          </div>
        </div>

        <div className="footer__bottom">
          <p>{COMPANY.copyright}</p>
          <p className="footer__sign">{COMPANY.footerDescriptor}</p>
        </div>
      </div>
    </footer>
  );
}
