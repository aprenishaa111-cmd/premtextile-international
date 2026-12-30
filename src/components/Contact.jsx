import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import '../styles/contact-editorial.css';
import { COMPANY, ENQUIRY_TYPES, OFFICES } from '../data/site.js';
import ActionButton from './ActionButton.jsx';


gsap.registerPlugin(ScrollTrigger);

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

function EnquirySelect({ value, onChange }) {
  const root = useRef(null);
  const button = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!open) return;
    const outside = event => { if (!root.current?.contains(event.target)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const option = root.current?.querySelector('#contact-option-' + active);
    const list = option?.parentElement;
    if (list && option) {
      if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
      else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
    }
  }, [open, active]);
  const show = () => { setActive(Math.max(0, ENQUIRY_TYPES.indexOf(value))); setOpen(true); };
  const choose = index => { onChange(ENQUIRY_TYPES[index]); setOpen(false); button.current?.focus(); };
  const keyDown = event => {
    if (event.key === 'Escape' || event.key === 'Tab') { setOpen(false); if (event.key === 'Escape') event.preventDefault(); return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) show();
      else setActive(i => (i + (event.key === 'ArrowDown' ? 1 : -1) + ENQUIRY_TYPES.length) % ENQUIRY_TYPES.length);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault(); setOpen(true); setActive(event.key === 'Home' ? 0 : ENQUIRY_TYPES.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault(); open ? choose(active) : show();
    }
  };
  return <div ref={root} className="contact-select">
    <button ref={button} id="contact-type" type="button" role="combobox" aria-labelledby="contact-type-label"
      aria-expanded={open} aria-controls="contact-type-options" aria-haspopup="listbox"
      aria-activedescendant={open ? 'contact-option-' + active : undefined}
      onClick={() => open ? setOpen(false) : show()} onKeyDown={keyDown}>
      <span>{value || 'Select enquiry type'}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
    </button>
    {open && <ul id="contact-type-options" role="listbox" aria-labelledby="contact-type-label">
      {ENQUIRY_TYPES.map((type, i) => <li key={type} id={'contact-option-' + i} role="option"
        aria-selected={value === type} className={active === i ? 'is-active' : ''}
        onPointerMove={() => setActive(i)} onMouseDown={event => event.preventDefault()} onClick={() => choose(i)}>{type}</li>)}
    </ul>}
  </div>;
}

function OfficeDetails({ office }) {
  const [copied, setCopied] = useState('');
  const address = office.lines.join(' ');
  const copy = async () => {
    try { await navigator.clipboard.writeText(address); setCopied('Address copied.'); }
    catch { setCopied('Unable to copy. Please select the address above.'); }
  };
  return <article className="contact-office">
    <div className="contact-office-divider" aria-hidden="true" />
    <h3 className="contact-office-mask"><span>{office.label}</span></h3>
    <address>{office.lines.map(line => <span key={line}>{line}</span>)}</address>
    <div className="contact-office-actions">
      <a href={'tel:' + COMPANY.phones[0].replace(/\s/g, '')}>Call</a>
      <a href={'mailto:' + COMPANY.email}>Email</a>
      <button type="button" onClick={copy}>Copy address</button>
      <a href={'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(address)} target="_blank" rel="noreferrer">Get directions</a>
    </div>
    <p className="contact-copy-status" role="status">{copied}</p>
  </article>;
}

export default function Contact({ enquiry }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const root = useRef(null);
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

    setSubmitting(true);
    setStatus('Preparing your email…');
    requestAnimationFrame(() => {
      try {
        window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        setStatus('Your email app is opening with your message. If nothing happens, please write to info@premtextile.com.');
      } catch {
        setStatus('Unable to open your email app. Please write to info@premtextile.com.');
      } finally {
        setSubmitting(false);
      }
    });
  };

  const hasErrors = Boolean(errors.email || errors.message);



  useLayoutEffect(() => {
    const el = root.current;
    const media = gsap.matchMedia();
    let mounted = true;
    const refresh = () => { if (mounted) ScrollTrigger.refresh(); };
    const img = el.querySelector('img');
    img.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
        intro.fromTo('.contact-mast-line:first-child span', { xPercent: -25, clipPath: 'inset(0 100% 0 0)' }, { xPercent: 0, clipPath: 'inset(0 0% 0 0)', duration: .8 }, 0)
          .fromTo('.contact-mast-line:last-child span', { xPercent: 25, clipPath: 'inset(0 0 0 100%)' }, { xPercent: 0, clipPath: 'inset(0 0 0 0%)', duration: .8 }, .1)
          .fromTo('.contact-photo-mask', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .8 }, .12)
          .fromTo('.contact-form-area', { clipPath: 'inset(0 0 0 8%)' }, { clipPath: 'inset(0 0 0 0%)', duration: .8 }, .1);
        if (window.innerWidth > 800) {
          gsap.to('.contact-photo-mask, .contact-info-inner > p, .contact-direct', { y: 120, ease: 'none', scrollTrigger: {
            trigger: '.contact-main', start: 'top 70%', end: 'bottom 20%', scrub: .8, invalidateOnRefresh: true
          } });
        }
        const offices = el.querySelector('.contact-offices');
        gsap.fromTo(offices.querySelector('.contact-offices-heading > span'), { xPercent: -105 }, {
          xPercent: 0, ease: 'none',
          scrollTrigger: { trigger: offices, start: 'top 95%', end: 'top 55%', scrub: .8 }
        });
        offices.querySelectorAll('.contact-office').forEach(office => {
          const sequence = gsap.timeline({ scrollTrigger: {
            trigger: office, start: 'top 95%', end: 'top 48%', scrub: .8, invalidateOnRefresh: true
          } });
          sequence.fromTo(office.querySelector('.contact-office-divider'), { scaleX: 0 }, {
            scaleX: 1, ease: 'none', duration: .7
          }, 0)
            .fromTo(office.querySelector('h3 > span'), { xPercent: -105 }, {
              xPercent: 0, ease: 'none', duration: .7
            }, .12)
            .fromTo(office.querySelectorAll('address span'), { clipPath: 'inset(0 100% 0 0)' }, {
              clipPath: 'inset(0 0% 0 0)', stagger: .08, ease: 'none', duration: .65
            }, .24);
        });
        gsap.fromTo('.contact-end-rule', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.contact-end-rule', start: 'top 95%', end: 'top 65%', scrub: .8 } });
        const footer = el.closest('main')?.nextElementSibling;
        if (footer?.matches('footer')) gsap.fromTo(footer, { clipPath: 'inset(12% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', ease: 'none',
          scrollTrigger: { trigger: footer, start: 'top 100%', end: 'top 70%', scrub: .8 } });
      }, el);
      return () => ctx.revert();
    });
    return () => { mounted = false; img.removeEventListener('load', refresh); media.revert(); };
  }, []);

  return <section ref={root} className="contact-editorial" aria-labelledby="contact-title">
    <header className="contact-mast" data-header-theme="dark">
      <div className="ec-wrap">
        <h1 id="contact-title">
          <span className="contact-mast-line"><span>Great partnerships.</span></span>
          <span className="contact-mast-line"><span>Begin with a conversation.</span></span>
        </h1>
        <p className="contact-mast-copy">Contact Us to Explore Our Textile Collections</p>
      </div>
    </header>
    <div className="contact-main">
      <div className="contact-info-panel" data-header-theme="dark">
        <div className="contact-info-inner">
          <div className="contact-image-track"><figure className="contact-photo-mask">
            <img src="/images/site/hero.jpg" alt="Aerial view of the Prem Textiles factory surrounded by trees" width="1920" height="1080" fetchPriority="high" />
          </figure></div>
          <p>For bulk orders, private label, and export enquiries — please mention your country of destination and product requirements in your message. We serve buyers across USA, Europe, Australia, Japan, and more.</p>
          <div className="contact-direct">
            <div><span>Email</span><a href={'mailto:' + COMPANY.email}>{COMPANY.email}</a></div>
            <div><span>Telephone</span>{COMPANY.phones.map(phone => <a key={phone} href={'tel:' + phone.replace(/\s/g, '')}>{phone}</a>)}</div>
          </div>
        </div>
      </div>
      <div className="contact-form-panel" data-header-theme="light">
        <div className="contact-form-area">
          <h2 className="contact-form-title">{form.enquiryType || 'Send us a message.'}</h2>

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
              <EnquirySelect value={form.enquiryType} onChange={value => setForm(previous => ({ ...previous, enquiryType: value }))} />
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
                placeholder={form.enquiryType ? `Tell us about your ${form.enquiryType.toLowerCase()}, destination and requirements…` : "Country of destination, product requirements, quantities…"}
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
              <ActionButton type="submit" className="form__submit" disabled={submitting}>
                {submitting ? 'Preparing…' : 'Send Message'}
              </ActionButton>
              <p className={`form__status${status && hasErrors ? ' is-error' : ''}`} role="status" aria-live="polite">
                {status}
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
    <section className="contact-offices" data-header-theme="light">
      <div className="ec-wrap contact-offices-layout">
        <h2 className="contact-offices-heading contact-office-mask"><span>Our presence in Karur.</span></h2>
        <div className="contact-office-grid">{OFFICES.map(office =>
          <OfficeDetails key={office.label} office={office} />)}</div>
      </div>
    </section>
    <div className="contact-end-rule" aria-hidden="true" />
  </section>;
}
