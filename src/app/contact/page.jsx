'use client';

import { usePageSettings } from '@/hooks/usePageSettings';
import { DEFAULT_CONTACT_PAGE } from '@/lib/pageDefaults';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePageStyle } from '@/hooks/usePageStyle';
import { useReveal } from '@/hooks/useReveal';

const SERVICES = [
  'Interior Painting',
  'Exterior Painting',
  'Limewash Specialist',
  'Decorative Finishes',
  'Spray Painting',
  'Commercial Painting',
  'Other / not sure',
];

const BUDGETS = [
  'Under £500',
  '£500 – £1,000',
  '£1,000 – £2,500',
  '£2,500 – £5,000',
  '£5,000+',
  'Not sure yet',
];

const NEXT_DAY = {
  Mon: 'Tuesday',
  Tue: 'Wednesday',
  Wed: 'Thursday',
  Thu: 'Friday',
  Fri: 'Saturday',
  Sat: 'Monday',
};

function getOpenStatus() {
  try {
    const parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/London',
      weekday: 'short',
      hour: 'numeric',
      hour12: false,
    })
      .formatToParts(new Date())
      .forEach((x) => {
        parts[x.type] = x.value;
      });

    const day = parts.weekday;
    const hour = (+parts.hour) % 24;

    if (day === 'Sun') {
      return { isOpen: false, text: 'Closed today · Sunday by request' };
    }
    if (hour >= 8 && hour < 17) {
      return { isOpen: true, text: 'We’re open now · until 5pm' };
    }
    if (hour < 8) {
      return { isOpen: false, text: 'Closed now · opens 8am today' };
    }
    return { isOpen: false, text: `Closed now · reopens 8am ${NEXT_DAY[day]}` };
  } catch {
    return { isOpen: true, text: 'Mon–Sat: 8am – 5pm' };
  }
}

export function Contact() {
  usePageStyle('/assets/css/contact.css');
  useReveal();

  const [openStatus, setOpenStatus] = useState({ isOpen: false, text: 'Checking opening hours…' });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [mailtoUrl, setMailtoUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    postcode: '',
    service: '',
    budget: '',
    details: '',
  });

  const [companyInfo, setCompanyInfo] = useState({
    phone1: '07309 092376',
    phone2: '02034 880652',
    email: 'contact@ar-mattandgloss-decorators.com',
    address: '23 Church Road, Richmond, Surrey TW9 2QA',
  });

  useEffect(() => {
    document.title = 'Contact Us | AR Matt & Gloss Decorators';
    setOpenStatus(getOpenStatus());

    fetch('/api/settings')
      .then((r) => r.json())
      .then((j) => {
        if (j.success && j.settings?.company) {
          setCompanyInfo((prev) => ({ ...prev, ...j.settings.company }));
        }
      })
      .catch((e) => console.error(e));
  }, []);

  const handleChange = (field, val) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: false }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {
      name: !formData.name.trim(),
      email: !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(formData.email.trim()),
      phone: formData.phone.replace(/\D/g, '').length < 7,
      service: !formData.service,
      details: !formData.details.trim(),
    };

    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) return;

    // Send lead to backend API
    fetch('/api/queries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        postcode: formData.postcode,
        service: formData.service,
        budget: formData.budget,
        details: formData.details,
        source: 'Contact Page (/contact)',
      }),
    }).catch((err) => console.error('Error submitting query to backend:', err));

    const body =
      `Name: ${formData.name}\n` +
      `Email: ${formData.email}\n` +
      `Phone: ${formData.phone}\n` +
      `Pincode: ${formData.postcode || 'Not specified'}\n` +
      `Service: ${formData.service}\n` +
      `Budget: ${formData.budget || 'Not specified'}\n\n` +
      `Project details:\n${formData.details}`;

    const mail =
      `mailto:contact@ar-mattandgloss-decorators.com` +
      `?subject=${encodeURIComponent(`Quote request: ${formData.service}`)}` +
      `&body=${encodeURIComponent(body)}`;

    setMailtoUrl(mail);
    setFormSubmitted(true);
  };

  const { pageData: contactPageData, company: syncedCompany } = usePageSettings('contactPage', DEFAULT_CONTACT_PAGE);
  const activeCompany = {
    ...companyInfo,
    ...syncedCompany,
  };

  return (
    <main className="contact-page">
      {/* Hero */}
      <div className="hero">
        <div className="bg" aria-hidden="true">{contactPageData.bgText}</div>
        <div className="w">
          <div className="crumb">
            <Link href="/">Home</Link>/<b>Contact</b>
          </div>
          <div className="eb">{contactPageData.eyebrow}</div>
          <h1>
            {contactPageData.titlePrefix || 'Get in'} <span>{contactPageData.titleHighlight || 'Touch'}</span>
          </h1>
          <p className="lead">
            {contactPageData.lead}
          </p>
          <div className="open" id="open">
            <i className={openStatus.isOpen ? 'on' : ''}></i>
            <span id="ot">{openStatus.text}</span>
          </div>
        </div>
      </div>

      {/* Info cards + form */}
      <div className="main">
        <div className="w g">
          <div className="info rvl">
            <div className="cd">
              <span className="ic">
                <svg className="i"><use href="#ph" /></svg>
              </span>
              <div>
                <small>Phone</small>
                <h3>Call us</h3>
                <div className="cl">
                  <a href={`tel:${activeCompany.phone1.replace(/\s+/g, '')}`}>{activeCompany.phone1}</a>
                  <a href={`tel:${activeCompany.phone2.replace(/\s+/g, '')}`}>{activeCompany.phone2}</a>
                </div>
              </div>
            </div>

            <a className="cd" href={`mailto:${activeCompany.email}`}>
              <span className="ic">
                <svg className="i"><use href="#ml" /></svg>
              </span>
              <div>
                <small>Email</small>
                <h3>Write to us</h3>
                <p className="cd-val" style={{ wordBreak: 'break-word' }}>
                  {activeCompany.email}
                </p>
              </div>
            </a>

            <a
              className="cd"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeCompany.address)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="ic">
                <svg className="i"><use href="#mp" /></svg>
              </span>
              <div>
                <small>Address</small>
                <h3>Visit us</h3>
                <p className="cd-val">
                  {activeCompany.address}
                </p>
                <p>Open in Google Maps ↗</p>
              </div>
            </a>

            <div className="cd">
              <span className="ic">
                <svg className="i"><use href="#cl" /></svg>
              </span>
              <div>
                <small>Business hours</small>
                <h3>When we’re in</h3>
                <div className="hrs">
                  <b>Monday to Friday</b>
                  <span className="t">{contactPageData.hoursMondayFriday}</span>
                  <b>Saturday</b>
                  <span className="t">{contactPageData.hoursSaturday}</span>
                  <b>Sunday</b>
                  <span>{contactPageData.hoursSunday}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="fm rvl" id="form">
            <h2>{contactPageData.formTitle}</h2>
            <p>
              {contactPageData.formLead}
            </p>

            <form id="f" noValidate onSubmit={handleSubmit} suppressHydrationWarning>
              {!formSubmitted ? (
                <div id="fb" style={{ display: 'grid', gap: '18px' }}>
                  <div className={`fld ${errors.name ? 'bad' : ''}`}>
                    <label htmlFor="n">Full Name <b>*</b></label>
                    <input
                      id="n"
                      autoComplete="name"
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      suppressHydrationWarning
                    />
                    <div className="er">Please enter your name.</div>
                  </div>

                  <div className="f2">
                    <div className={`fld ${errors.email ? 'bad' : ''}`}>
                      <label htmlFor="e">Email Address <b>*</b></label>
                      <input
                        id="e"
                        type="email"
                        autoComplete="email"
                        placeholder="you@email.com"
                        value={formData.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        suppressHydrationWarning
                      />
                      <div className="er">Please enter a valid email address.</div>
                    </div>

                    <div className={`fld ${errors.phone ? 'bad' : ''}`}>
                      <label htmlFor="p">Phone Number <b>*</b></label>
                      <input
                        id="p"
                        type="tel"
                        autoComplete="tel"
                        placeholder="e.g. 07700 900123"
                        value={formData.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        suppressHydrationWarning
                      />
                      <div className="er">Please enter your phone number.</div>
                    </div>
                  </div>

                  <div className="f2">
                    <div className={`fld ${errors.service ? 'bad' : ''}`}>
                      <label htmlFor="s">Service Type <b>*</b></label>
                      <select
                        id="s"
                        value={formData.service}
                        onChange={(e) => handleChange('service', e.target.value)}
                        suppressHydrationWarning
                      >
                        <option value="">Select a service</option>
                        {SERVICES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <div className="er">Please choose a service.</div>
                    </div>

                    <div className="fld">
                      <label htmlFor="bd">Budget</label>
                      <select
                        id="bd"
                        value={formData.budget}
                        onChange={(e) => handleChange('budget', e.target.value)}
                        suppressHydrationWarning
                      >
                        <option value="">Select a range</option>
                        {BUDGETS.map((b) => (
                          <option key={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="fld">
                    <label htmlFor="pc">Pincode</label>
                    <input
                      id="pc"
                      type="text"
                      autoComplete="postal-code"
                      placeholder="e.g. TW9 2QA"
                      value={formData.postcode}
                      onChange={(e) => handleChange('postcode', e.target.value)}
                      suppressHydrationWarning
                    />
                  </div>

                  <div className={`fld ${errors.details ? 'bad' : ''}`}>
                    <label htmlFor="d">Project Details <b>*</b></label>
                    <textarea
                      id="d"
                      placeholder="Tell us about your project: rooms or areas, finishes, timing…"
                      value={formData.details}
                      onChange={(e) => handleChange('details', e.target.value)}
                      suppressHydrationWarning
                    />
                    <div className="er">Please tell us a little about your project.</div>
                  </div>

                  <button className="btn p" type="submit" style={{ justifyContent: 'center' }} suppressHydrationWarning>
                    Send Message{' '}
                    <svg className="i">
                      <use href="#ar" />
                    </svg>
                  </button>
                  <small className="note">{contactPageData.formNote}</small>
                </div>
              ) : (
                <div className="ok" id="ok" style={{ display: 'block' }}>
                  <div className="tick">
                    <svg className="i"><use href="#ck" /></svg>
                  </div>
                  <h3>Thank you!</h3>
                  <p>
                    Your email app should open with your message ready to send. If it doesn’t, email us at contact@ar-mattandgloss-decorators.com or call 07309 092376.
                  </p>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Areas */}
      <section className="contact-areas">
        <div className="w">
          <div className="eb">{contactPageData.areasEyebrow}</div>
          <h2>{contactPageData.areasTitle}</h2>
          <p className="lead">
            {contactPageData.areasLead}
          </p>
          <div className="ar">
            {(Array.isArray(contactPageData.areasList) && contactPageData.areasList.length > 0
              ? contactPageData.areasList
              : ['Surrey', 'London', 'Greater London']
            ).map((area, i) => (
              <span key={i}>{area}</span>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq">
        <div className="w" style={{ maxWidth: '860px' }}>
          <div className="eb">Before you write</div>
          <h2 style={{ marginBottom: '20px' }}>Quick answers.</h2>

          <details open>
            <summary>Is the quote free?</summary>
            <p>Yes. Contact us to arrange your free, no-obligation quotation and consultation.</p>
          </details>
          <details>
            <summary>How quickly will you reply?</summary>
            <p>We aim to reply within 24 hours. For something urgent, call 07309 092376.</p>
          </details>
          <details>
            <summary>Are you insured?</summary>
            <p>Yes, we are fully insured and licensed, and every job is backed by our satisfaction guarantee.</p>
          </details>
          <details>
            <summary>What can I include in my message?</summary>
            <p>
              Tell us the rooms or areas, the finish you have in mind and your timing. Photos can be sent by email after your first message.
            </p>
          </details>
          <details>
            <summary>Do you offer colour consultations before starting?</summary>
            <p>
              Yes. Every painting and decorating project includes practical advice on shades, finishes, and durable materials suited to the light and use of each room, whether you are refreshing a single hallway or redecorating an entire family home.
            </p>
          </details>
          <details>
            <summary>How do you protect furniture and floors during the work?</summary>
            <p>
              Before any preparation or painting begins, we carefully cover floors, staircases, worktops, and furniture. At the end of every working day we tidy our tools and leave your home clean, safe, and easy to live in.
            </p>
          </details>
          <details>
            <summary>Which London and Surrey areas do you visit for quotes?</summary>
            <p>
              We cover Richmond, Kew, Sheen, Barnes, Putney, Chelsea, Kensington, Fulham, Chiswick, Wimbledon, Kingston, Twickenham, Paddington, Hampstead, and surrounding areas across Greater London and up to 30 miles outside the M25.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}

export default Contact;
