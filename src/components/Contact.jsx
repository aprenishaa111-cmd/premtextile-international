import { Fragment, useEffect, useRef, useState } from 'react';
import { COMPANY, ENQUIRY_TYPES, OFFICES } from '../data/site.js';
import RisingHeadline from './RisingHeadline.jsx';
import BlobButton from './BlobButton.jsx';

const TITLE_LINES = [["Let's", 'Start', 'a'], [{ w: 'Conversation', em: true }]];
const EMPTY_FORM = { name: '', phone: '', email: '', company: '', enquiryType: '', message: '' };

function validateEmail(value) {
  const trimmed = value.trim();
  if (!trimmed) return 'Please enter your email address.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return 'Please enter a valid email address.';
  return '';
}

function validateMessage(value) {
  if (!value.trim()) return 'Please tell us a little about your enquiry.';
  return '';
}

export default function Contact({ enquiry }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState('');
  const fieldRefs = useRef({});
  const lastEnquiryId = useRef(null);

  useEffect(() => {
    if (!enquiry || enquiry.id === lastEnquiryId.current) return;
    lastEnquiryId.current = enquiry.id;

    const isBespoke = enquiry.product === 'Custom Orders & Private Label';
    setForm((previous) => ({
      ...previous,
      enquiryType: isBespoke ? 'Private Label' : 'Product Enquiry',
      message: isBespoke
        ? 'I would like to discuss custom orders and private label manufacturing.'
        : `I'm interested in ${enquiry.product}. Please share your catalogue and export details.`,
    }));
    setErrors((previous) => ({ ...previous, message: '' }));
    setStatus('');
  }, [enquiry]);

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setForm((previous) => ({ ...previous, [field]: value }));

    if (attempted && (field === 'email' || field === 'message')) {
      const nextError = field === 'email' ? validateEmail(value) : validateMessage(value);
      setErrors((previous) => ({ ...previous, [field]: nextError }));
    }
  };

  const handleBlur = (field) => () => {
    if (!attempted) return;
    const nextError =
      field === 'email' ? validateEmail(form.email) : field === 'message' ? validateMessage(form.message) : '';
    setErrors((previous) => ({ ...previous, [field]: nextError }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setAttempted(true);

    const nextErrors = {
      email: validateEmail(form.email),
      message: validateMessage(form.message),
    };
    setErrors(nextErrors);

    if (nextErrors.email || nextErrors.message) {
      setStatus('Please check the highlighted fields.');
      const firstInvalid = nextErrors.email ? 'email' : 'message';
      requestAnimationFrame(() => fieldRefs.current[firstInvalid]?.focus());
      return;
    }

    const subject = `Website enquiry — ${form.enquiryType || 'General Enquiry'}${
      form.name.trim() ? ` — ${form.name.trim()}` : ''
    }`;
    const body = [
      `Full Name: ${form.name.trim() || '—'}`,
      `Phone Number: ${form.phone.trim() || '—'}`,
      `Email Address: ${form.email.trim()}`,
      `Company / Organisation: ${form.company.trim() || '—'}`,
      `Enquiry Type: ${form.enquiryType || 'General Enquiry'}`,
      '',
      form.message.trim(),
    ].join('\r\n');

    window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus('Your email app is opening with your message. If nothing happens, please write to info@premtextile.com.');
  };

  const hasErrors = Boolean(errors.email || errors.message);

  return (
    <section id="contact" className="section contact" data-header-theme="light" data-rise-scope="contact" aria-labelledby="contact-title">
      <div className="container contact__grid">
        <div className="contact__intro">
          <p className="eyebrow rise-meta">
            <span className="eyebrow__num">07</span>
            <span>Get In Touch</span>
          </p>

          <RisingHeadline as="h2" id="contact-title" className="contact__title" lines={TITLE_LINES} />

          <p className="contact__lead rise-meta" style={{ '--meta-delay': '300ms' }}>
            Contact Us to Explore
            <br />
            Our Textile Collections
          </p>

          <p className="contact__note rise-meta" style={{ '--meta-delay': '360ms' }}>
            For bulk orders, private label, and export enquiries — please mention your country of destination and
            product requirements in your message. We serve buyers across USA, Europe, Australia, Japan, and more.
          </p>

          <div className="contact__block rise-meta" style={{ '--meta-delay': '440ms' }}>
            <h3 className="contact__sub">Our Offices</h3>
            <div className="offices">
              {OFFICES.map((office) => (
                <div className="office" key={office.label}>
                  <p className="office__label">{office.label}</p>
                  <address className="office__address">
                    {office.lines.map((line, index) => (
                      <Fragment key={line}>
                        {index > 0 ? <br /> : null}
                        {line}
                      </Fragment>
                    ))}
                  </address>
                </div>
              ))}
            </div>
          </div>

          <dl className="contact__channels rise-meta" style={{ '--meta-delay': '520ms' }}>
            <div className="channel">
              <dt>Telephone</dt>
              <dd>
                <a href="tel:+914324231986">+91 4324 231986</a>
                <br />
                <a href="tel:+914324232232">+91 4324 232232</a>
              </dd>
            </div>
            <div className="channel">
              <dt>Email</dt>
              <dd>
                <a href="mailto:info@premtextile.com">info@premtextile.com</a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="contact__form-panel rise-meta" style={{ '--meta-delay': '400ms' }}>
          <h3 className="form__title">Send Us a Message</h3>

          <form className="enquiry-form" noValidate onSubmit={handleSubmit}>
            <div className="form__row">
              <div className="field">
                <label htmlFor="contact-name">Full Name</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={updateField('name')}
                />
              </div>

              <div className="field">
                <label htmlFor="contact-phone">Phone Number</label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={updateField('phone')}
                />
              </div>
            </div>

            <div className="form__row">
              <div className={`field${errors.email ? ' field--error' : ''}`}>
                <label htmlFor="contact-email">
                  Email Address <span className="field__req" aria-hidden="true">*</span>
                  <span className="sr-only"> (required)</span>
                </label>
                <input
                  ref={(node) => {
                    fieldRefs.current.email = node;
                  }}
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  aria-required="true"
                  aria-invalid={errors.email ? 'true' : undefined}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  value={form.email}
                  onChange={updateField('email')}
                  onBlur={handleBlur('email')}
                />
                {errors.email ? (
                  <p className="field__error" id="contact-email-error">
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div className="field">
                <label htmlFor="contact-company">Company / Organisation</label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  value={form.company}
                  onChange={updateField('company')}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="contact-type">Enquiry Type</label>
              <select
                id="contact-type"
                name="enquiryType"
                value={form.enquiryType}
                onChange={updateField('enquiryType')}
              >
                <option value="">Select enquiry type</option>
                {ENQUIRY_TYPES.map((type) => (
                  <option value={type} key={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className={`field${errors.message ? ' field--error' : ''}`}>
              <label htmlFor="contact-message">
                Your Message <span className="field__req" aria-hidden="true">*</span>
                <span className="sr-only"> (required)</span>
              </label>
              <textarea
                ref={(node) => {
                  fieldRefs.current.message = node;
                }}
                id="contact-message"
                name="message"
                rows="5"
                required
                aria-required="true"
                aria-invalid={errors.message ? 'true' : undefined}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                placeholder="Country of destination, product requirements, quantities…"
                value={form.message}
                onChange={updateField('message')}
                onBlur={handleBlur('message')}
              />
              {errors.message ? (
                <p className="field__error" id="contact-message-error">
                  {errors.message}
                </p>
              ) : null}
            </div>

            <div className="form__actions">
              <BlobButton type="submit" className="form__submit">
                Send Message <span aria-hidden="true">→</span>
              </BlobButton>
              <p className={`form__status${status && hasErrors ? ' is-error' : ''}`} role="status" aria-live="polite">
                {status}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}