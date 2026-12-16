'use client';

import React from 'react';
import ImageUploadField from '@/components/ImageUploadField';
import {
  DEFAULT_SERVICES_PAGE,
  getDefaultServiceDetail,
  DEFAULT_LIMEWASH_PAGE,
  DEFAULT_PORTFOLIO_PAGE,
  DEFAULT_CONTACT_PAGE,
  DEFAULT_TESTIMONIALS_PAGE,
} from '@/lib/pageDefaults';

const cardStyle = {
  background: '#ffffff',
  padding: '22px 24px',
  borderRadius: '14px',
  border: '1px solid #E5E7EB',
  display: 'flex',
  flexDirection: 'column',
  gap: '14px',
};

const cardHeaderStyle = {
  margin: 0,
  fontSize: '0.92rem',
  fontWeight: 800,
  color: '#222222',
  borderBottom: '1px solid #F1F3F2',
  paddingBottom: '10px',
  textTransform: 'uppercase',
  letterSpacing: '0.02em',
};

const labelStyle = {
  display: 'block',
  fontSize: '0.74rem',
  fontWeight: 700,
  color: '#64748b',
  marginBottom: '4px',
};

const inputStyle = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: '8px',
  background: '#F9F9F9',
  border: '1px solid #D1D5DB',
  fontSize: '0.84rem',
  color: '#111827',
  boxSizing: 'border-box',
};

const textareaStyle = {
  ...inputStyle,
  minHeight: '68px',
  resize: 'vertical',
  fontFamily: 'inherit',
};

const saveBtnStyle = {
  padding: '10px 20px',
  borderRadius: '8px',
  background: '#8F9C95',
  color: '#ffffff',
  border: 'none',
  fontSize: '0.84rem',
  fontWeight: 800,
  cursor: 'pointer',
};

const addBtnStyle = {
  padding: '7px 14px',
  borderRadius: '8px',
  background: '#F4F5F4',
  color: '#334155',
  border: '1px solid #D5DDD9',
  fontSize: '0.78rem',
  fontWeight: 700,
  cursor: 'pointer',
};

const removeBtnStyle = {
  padding: '4px 10px',
  borderRadius: '6px',
  background: '#fef2f2',
  color: '#b91c1c',
  border: '1px solid #fecaca',
  fontSize: '0.74rem',
  fontWeight: 700,
  cursor: 'pointer',
};

function Field({ label, value, onChange, multiline = false, placeholder = '' }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {multiline ? (
        <textarea
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={textareaStyle}
        />
      ) : (
        <input
          type="text"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={inputStyle}
        />
      )}
    </div>
  );
}

function useSectionUpdater(settings, setSettings, sectionKey, defaultObj, subKey = null) {
  const sectionRaw = settings?.[sectionKey] || {};
  const current = subKey
    ? { ...defaultObj, ...(sectionRaw?.[subKey] || {}) }
    : { ...defaultObj, ...sectionRaw };

  const updateField = (key, value) => {
    setSettings((prev) => {
      if (subKey) {
        const prevSec = prev?.[sectionKey] || {};
        return {
          ...prev,
          [sectionKey]: {
            ...prevSec,
            [subKey]: {
              ...(prevSec?.[subKey] || {}),
              [key]: value,
            },
          },
        };
      }
      return {
        ...prev,
        [sectionKey]: {
          ...(prev?.[sectionKey] || {}),
          [key]: value,
        },
      };
    });
  };

  return { data: current, updateField };
}

export function ServicesPageEditor({ settings, setSettings, onSave }) {
  const { data, updateField } = useSectionUpdater(settings, setSettings, 'servicesPage', DEFAULT_SERVICES_PAGE);
  const steps = Array.isArray(data.processSteps) ? data.processSteps : DEFAULT_SERVICES_PAGE.processSteps;
  const brands = Array.isArray(data.brandsList) ? data.brandsList : DEFAULT_SERVICES_PAGE.brandsList;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F3F2', paddingBottom: '10px' }}>
          <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#222222' }}>SERVICES PAGE HERO &amp; STATS</h4>
          <button type="button" onClick={() => onSave('Services Page')} style={saveBtnStyle}>
            Save Services Page
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
          <Field label="Eyebrow Label" value={data.eyebrow} onChange={(v) => updateField('eyebrow', v)} />
          <Field label="Title Prefix" value={data.titlePrefix} onChange={(v) => updateField('titlePrefix', v)} />
          <Field label="Title Highlight" value={data.titleHighlight} onChange={(v) => updateField('titleHighlight', v)} />
        </div>
        <Field label="Hero Lead Copy" value={data.lead} onChange={(v) => updateField('lead', v)} multiline />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px' }}>
          <Field label="Stat 1 Label" value={data.stat1Label} onChange={(v) => updateField('stat1Label', v)} />
          <Field label="Stat 2 Label" value={data.stat2Label} onChange={(v) => updateField('stat2Label', v)} />
          <Field label="Stat 3 Value" value={data.stat3Value} onChange={(v) => updateField('stat3Value', v)} />
          <Field label="Stat 3 Label" value={data.stat3Label} onChange={(v) => updateField('stat3Label', v)} />
        </div>
      </div>

      <div style={cardStyle}>
        <h4 style={cardHeaderStyle}>BRANDS SHOWCASE SECTION</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Field label="Brands Eyebrow" value={data.brandsEyebrow} onChange={(v) => updateField('brandsEyebrow', v)} />
          <Field label="Brands Heading" value={data.brandsTitle} onChange={(v) => updateField('brandsTitle', v)} />
        </div>
        <Field label="Brands Lead" value={data.brandsLead} onChange={(v) => updateField('brandsLead', v)} multiline />
        <Field
          label="Brand Names (comma separated)"
          value={brands.join(', ')}
          onChange={(v) => updateField('brandsList', v.split(',').map((s) => s.trim()).filter(Boolean))}
        />
      </div>

      <div style={cardStyle}>
        <h4 style={cardHeaderStyle}>4-STEP PROCESS &amp; BOTTOM CTA</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Field label="Process Eyebrow" value={data.processEyebrow} onChange={(v) => updateField('processEyebrow', v)} />
          <Field label="Process Heading" value={data.processTitle} onChange={(v) => updateField('processTitle', v)} />
        </div>
        <Field label="Process Lead" value={data.processLead} onChange={(v) => updateField('processLead', v)} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {steps.map((st, idx) => (
            <div key={idx} style={{ background: '#F9F9F9', padding: '12px', borderRadius: '10px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Field
                label={`Step ${idx + 1} Title`}
                value={st.title}
                onChange={(v) => {
                  const next = steps.map((item, i) => (i === idx ? { ...item, title: v } : item));
                  updateField('processSteps', next);
                }}
              />
              <Field
                label={`Step ${idx + 1} Description`}
                value={st.desc}
                onChange={(v) => {
                  const next = steps.map((item, i) => (i === idx ? { ...item, desc: v } : item));
                  updateField('processSteps', next);
                }}
              />
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '4px' }}>
          <Field label="CTA Heading" value={data.ctaTitle} onChange={(v) => updateField('ctaTitle', v)} />
          <Field label="Primary Button Text" value={data.ctaPrimaryText} onChange={(v) => updateField('ctaPrimaryText', v)} />
          <Field label="CTA Description" value={data.ctaLead} onChange={(v) => updateField('ctaLead', v)} />
          <Field label="Secondary Button Text" value={data.ctaSecondaryText} onChange={(v) => updateField('ctaSecondaryText', v)} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => onSave('Services Page')} style={saveBtnStyle}>
            Save &amp; Publish Services Page
          </button>
        </div>
      </div>
    </div>
  );
}

export function ServiceDetailPageEditor({ slug, settings, setSettings, onSave }) {
  const defaults = getDefaultServiceDetail(slug);
  const { data, updateField } = useSectionUpdater(settings, setSettings, 'serviceDetails', defaults, slug);

  const included = Array.isArray(data.included) ? data.included : defaults.included;
  const marqueeWords = Array.isArray(data.marqueeWords) ? data.marqueeWords : defaults.marqueeWords;
  const processSteps = Array.isArray(data.processSteps) ? data.processSteps : defaults.processSteps;
  const spaces = Array.isArray(data.spaces) ? data.spaces : defaults.spaces;
  const faqs = Array.isArray(data.faqs) ? data.faqs : defaults.faqs;
  const brands = Array.isArray(data.brandsList) ? data.brandsList : defaults.brandsList;
  const photos = Array.isArray(data.photos) ? data.photos : (defaults.photos || []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F3F2', paddingBottom: '10px' }}>
          <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#222222' }}>HERO HEADLINE, STATS &amp; MARQUEE</h4>
          <button type="button" onClick={() => onSave(`${data.title} Page`)} style={saveBtnStyle}>
            Save &amp; Publish Page
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Field label="Eyebrow Label" value={data.eyebrow} onChange={(v) => updateField('eyebrow', v)} />
          <Field label="Main Page Title" value={data.title} onChange={(v) => updateField('title', v)} />
        </div>
        <Field label="Hero Lead Description" value={data.lead} onChange={(v) => updateField('lead', v)} multiline />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px' }}>
          <Field label="Stat 1 Label" value={data.stat1Label} onChange={(v) => updateField('stat1Label', v)} />
          <Field label="Stat 2 Label" value={data.stat2Label} onChange={(v) => updateField('stat2Label', v)} />
          <Field label="Stat 3 Value" value={data.stat3Value} onChange={(v) => updateField('stat3Value', v)} />
          <Field label="Stat 3 Label" value={data.stat3Label} onChange={(v) => updateField('stat3Label', v)} />
        </div>
        <Field
          label="Marquee Ticker Words (comma separated)"
          value={marqueeWords.join(', ')}
          onChange={(v) => updateField('marqueeWords', v.split(',').map((s) => s.trim()).filter(Boolean))}
        />
      </div>

      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F3F2', paddingBottom: '10px' }}>
          <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#222222' }}>WHAT&apos;S INCLUDED ({included.length} ITEMS)</h4>
          <button
            type="button"
            style={addBtnStyle}
            onClick={() => updateField('included', [...included, { title: 'New Deliverable', desc: 'Describe what is included.' }])}
          >
            + Add Item
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Field label="Section Eyebrow" value={data.includedEyebrow} onChange={(v) => updateField('includedEyebrow', v)} />
          <Field label="Section Heading" value={data.includedTitle} onChange={(v) => updateField('includedTitle', v)} />
        </div>
        <Field label="Section Lead" value={data.includedLead} onChange={(v) => updateField('includedLead', v)} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {included.map((item, idx) => (
            <div key={idx} style={{ background: '#F9F9F9', padding: '12px', borderRadius: '10px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748b' }}>ITEM {idx + 1}</span>
                {included.length > 1 && (
                  <button
                    type="button"
                    style={removeBtnStyle}
                    onClick={() => updateField('included', included.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                )}
              </div>
              <Field
                label="Title"
                value={item.title}
                onChange={(v) => updateField('included', included.map((it, i) => (i === idx ? { ...it, title: v } : it)))}
              />
              <Field
                label="Description"
                value={item.desc}
                onChange={(v) => updateField('included', included.map((it, i) => (i === idx ? { ...it, desc: v } : it)))}
                multiline
              />
            </div>
          ))}
        </div>

        <Field
          label="Introduction Heading"
          value={data.introHeading ?? 'INTRODUCTION – PIONEERING LIMEWASH PAINTING IN LONDON'}
          onChange={(v) => updateField('introHeading', v)}
        />
        <Field
          label="Introduction Paragraphs (one paragraph per line)"
          value={
            Array.isArray(data.introParagraphs)
              ? data.introParagraphs.join('\n')
              : 'At AR Matt & Gloss Decorators, we are passionate about bringing the timeless beauty of limewash painting to modern interiors. As pioneers in limewash painting and decorative finishes in London, we are proud to introduce a specialist approach that combines traditional craftsmanship, contemporary design and exceptional attention to detail.\nLimewash is more than just a paint finish. It is an art that transforms ordinary walls into beautiful, character-filled surfaces, creating a unique atmosphere through natural tonal variations, subtle movement and distinctive texture.\nWhether you are looking to create a luxurious living room, an elegant bedroom, a sophisticated reception area or a striking feature wall, our specialist limewash application can help bring your vision to life.\nOur ambition is simple: to make exceptional limewash finishes accessible to homeowners, designers and businesses throughout London, Greater London and Surrey.'
          }
          onChange={(v) => updateField('introParagraphs', v.split('\n').filter((p) => p.trim().length > 0))}
          multiline
        />
      </div>

      <div style={cardStyle}>
        <h4 style={cardHeaderStyle}>OUR WORK INTRO &amp; PROCESS</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
          <Field label="Work Eyebrow" value={data.workEyebrow} onChange={(v) => updateField('workEyebrow', v)} />
          <Field label="Work Title Line 1" value={data.workTitleLine1} onChange={(v) => updateField('workTitleLine1', v)} />
          <Field label="Work Title Emphasis" value={data.workTitleEm} onChange={(v) => updateField('workTitleEm', v)} />
        </div>
        <Field label="Work Summary" value={data.workSummary} onChange={(v) => updateField('workSummary', v)} multiline />
        <Field label="Work Footer Note" value={data.workFootNote} onChange={(v) => updateField('workFootNote', v)} />

        {/* Gallery Photos Editor (Living Room, Bedroom, Kitchen, Hallway, etc.) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '12px', borderTop: '1px solid #F1F3F2' }}>
          <h5 style={{ margin: 0, fontSize: '0.82rem', fontWeight: 800, color: '#222222', textTransform: 'uppercase' }}>
            Gallery Photos ({photos.length} Photos)
          </h5>
          <button
            type="button"
            style={addBtnStyle}
            onClick={() => updateField('photos', [...photos, { url: '', label: 'Living Room' }])}
          >
            + Add Photo
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {photos.map((ph, idx) => {
            const url = Array.isArray(ph) ? ph[0] : (ph.url || '');
            const label = Array.isArray(ph) ? ph[1] : (ph.label || '');
            return (
              <div key={idx} style={{ background: '#F9F9F9', padding: '12px', borderRadius: '10px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748b' }}>PHOTO {idx + 1}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {photos.length > 1 && (
                      <select
                        aria-label={`Move photo ${idx + 1} to position`}
                        value={idx + 1}
                        onChange={(e) => {
                          const targetIdx = Number(e.target.value) - 1;
                          if (Number.isNaN(targetIdx) || targetIdx < 0 || targetIdx >= photos.length || targetIdx === idx) return;
                          const next = [...photos];
                          const [moved] = next.splice(idx, 1);
                          next.splice(targetIdx, 0, moved);
                          updateField('photos', next);
                        }}
                        style={{
                          padding: '3px 6px',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          color: '#334155',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {photos.map((_, posIdx) => (
                          <option key={posIdx} value={posIdx + 1}>
                            #{posIdx + 1}
                          </option>
                        ))}
                      </select>
                    )}
                    <button
                      type="button"
                      disabled={idx === 0}
                      title="Move up"
                      onClick={() => {
                        if (idx === 0) return;
                        const next = [...photos];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        updateField('photos', next);
                      }}
                      style={{
                        padding: '3px 7px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        background: idx === 0 ? '#f1f5f9' : '#ffffff',
                        color: idx === 0 ? '#94a3b8' : '#334155',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: idx === 0 ? 'not-allowed' : 'pointer',
                      }}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === photos.length - 1}
                      title="Move down"
                      onClick={() => {
                        if (idx === photos.length - 1) return;
                        const next = [...photos];
                        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                        updateField('photos', next);
                      }}
                      style={{
                        padding: '3px 7px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        background: idx === photos.length - 1 ? '#f1f5f9' : '#ffffff',
                        color: idx === photos.length - 1 ? '#94a3b8' : '#334155',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: idx === photos.length - 1 ? 'not-allowed' : 'pointer',
                      }}
                    >
                      ↓
                    </button>
                    {photos.length > 1 && (
                      <button
                        type="button"
                        style={removeBtnStyle}
                        onClick={() => updateField('photos', photos.filter((_, i) => i !== idx))}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                <Field
                  label="Room / Section Label"
                  value={label}
                  onChange={(v) =>
                    updateField(
                      'photos',
                      photos.map((it, i) => (i === idx ? { url, label: v } : Array.isArray(it) ? { url: it[0], label: it[1] } : it))
                    )
                  }
                  placeholder="e.g. Living Room, Bedroom, Kitchen Interior"
                />
                <ImageUploadField
                  label="Project Photo"
                  value={url}
                  onChange={(newUrl) =>
                    updateField(
                      'photos',
                      photos.map((it, i) => (i === idx ? { url: newUrl, label } : Array.isArray(it) ? { url: it[0], label: it[1] } : it))
                    )
                  }
                />
              </div>
            );
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '6px' }}>
          <Field label="Process Eyebrow" value={data.processEyebrow} onChange={(v) => updateField('processEyebrow', v)} />
          <Field label="Process Heading" value={data.processTitle} onChange={(v) => updateField('processTitle', v)} />
        </div>
        <Field label="Process Lead" value={data.processLead} onChange={(v) => updateField('processLead', v)} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {processSteps.map((st, idx) => (
            <div key={idx} style={{ background: '#F9F9F9', padding: '12px', borderRadius: '10px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Field
                label={`Step ${idx + 1} Title`}
                value={st.title}
                onChange={(v) => updateField('processSteps', processSteps.map((it, i) => (i === idx ? { ...it, title: v } : it)))}
              />
              <Field
                label={`Step ${idx + 1} Description`}
                value={st.desc}
                onChange={(v) => updateField('processSteps', processSteps.map((it, i) => (i === idx ? { ...it, desc: v } : it)))}
              />
            </div>
          ))}
        </div>

        <Field
          label="Introduction Heading"
          value={data.introHeading ?? 'INTRODUCTION – PIONEERING LIMEWASH PAINTING IN LONDON'}
          onChange={(v) => updateField('introHeading', v)}
        />
        <Field
          label="Introduction Paragraphs (one paragraph per line)"
          value={
            Array.isArray(data.introParagraphs)
              ? data.introParagraphs.join('\n')
              : 'At AR Matt & Gloss Decorators, we are passionate about bringing the timeless beauty of limewash painting to modern interiors. As pioneers in limewash painting and decorative finishes in London, we are proud to introduce a specialist approach that combines traditional craftsmanship, contemporary design and exceptional attention to detail.\nLimewash is more than just a paint finish. It is an art that transforms ordinary walls into beautiful, character-filled surfaces, creating a unique atmosphere through natural tonal variations, subtle movement and distinctive texture.\nWhether you are looking to create a luxurious living room, an elegant bedroom, a sophisticated reception area or a striking feature wall, our specialist limewash application can help bring your vision to life.\nOur ambition is simple: to make exceptional limewash finishes accessible to homeowners, designers and businesses throughout London, Greater London and Surrey.'
          }
          onChange={(v) => updateField('introParagraphs', v.split('\n').filter((p) => p.trim().length > 0))}
          multiline
        />
      </div>

      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F3F2', paddingBottom: '10px' }}>
          <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#222222' }}>SPACES, FAQs, BRANDS &amp; QUOTE</h4>
          <button
            type="button"
            style={addBtnStyle}
            onClick={() => updateField('faqs', [...faqs, { q: 'New question?', a: 'Answer details here.' }])}
          >
            + Add FAQ
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Field label="Spaces Eyebrow" value={data.spacesEyebrow} onChange={(v) => updateField('spacesEyebrow', v)} />
          <Field label="Spaces Heading" value={data.spacesTitle} onChange={(v) => updateField('spacesTitle', v)} />
        </div>
        <Field
          label="Spaces / Room Types (comma separated)"
          value={spaces.join(', ')}
          onChange={(v) => updateField('spaces', v.split(',').map((s) => s.trim()).filter(Boolean))}
        />
        <Field label="FAQs Eyebrow" value={data.faqsEyebrow} onChange={(v) => updateField('faqsEyebrow', v)} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {faqs.map((f, idx) => (
            <div key={idx} style={{ background: '#F9F9F9', padding: '12px', borderRadius: '10px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748b' }}>FAQ {idx + 1}</span>
                {faqs.length > 1 && (
                  <button
                    type="button"
                    style={removeBtnStyle}
                    onClick={() => updateField('faqs', faqs.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                )}
              </div>
              <Field
                label="Question"
                value={f.q}
                onChange={(v) => updateField('faqs', faqs.map((it, i) => (i === idx ? { ...it, q: v } : it)))}
              />
              <Field
                label="Answer"
                value={f.a}
                onChange={(v) => updateField('faqs', faqs.map((it, i) => (i === idx ? { ...it, a: v } : it)))}
                multiline
              />
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Field label="Brands Eyebrow" value={data.brandsEyebrow} onChange={(v) => updateField('brandsEyebrow', v)} />
          <Field label="Brands Heading" value={data.brandsTitle} onChange={(v) => updateField('brandsTitle', v)} />
        </div>
        <Field label="Brands Lead" value={data.brandsLead} onChange={(v) => updateField('brandsLead', v)} multiline />
        <Field
          label="Trusted Brands (comma separated)"
          value={brands.join(', ')}
          onChange={(v) => updateField('brandsList', v.split(',').map((s) => s.trim()).filter(Boolean))}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Field label="More Services Eyebrow" value={data.moreEyebrow} onChange={(v) => updateField('moreEyebrow', v)} />
          <Field label="More Services Heading" value={data.moreTitle} onChange={(v) => updateField('moreTitle', v)} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
          <Field label="Quote Eyebrow" value={data.quoteEyebrow} onChange={(v) => updateField('quoteEyebrow', v)} />
          <Field label="Quote Title Prefix" value={data.quoteTitlePrefix} onChange={(v) => updateField('quoteTitlePrefix', v)} />
          <Field label="Quote Title Highlight" value={data.quoteTitleEm} onChange={(v) => updateField('quoteTitleEm', v)} />
        </div>
        <Field label="Quote Lead Copy" value={data.quoteLead} onChange={(v) => updateField('quoteLead', v)} multiline />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => onSave(`${data.title} Page`)} style={saveBtnStyle}>
            Save &amp; Publish Service Page
          </button>
        </div>
      </div>
    </div>
  );
}

export function LimewashPageEditor({ settings, setSettings, onSave }) {
  const { data, updateField } = useSectionUpdater(settings, setSettings, 'limewashPage', DEFAULT_LIMEWASH_PAGE);
  const tones = Array.isArray(data.tones) ? data.tones : DEFAULT_LIMEWASH_PAGE.tones;
  const accordions = Array.isArray(data.editorialAccordions) ? data.editorialAccordions : DEFAULT_LIMEWASH_PAGE.editorialAccordions;
  const spaces = Array.isArray(data.spaces) ? data.spaces : DEFAULT_LIMEWASH_PAGE.spaces;
  const marqueeWords = Array.isArray(data.marqueeWords) ? data.marqueeWords : DEFAULT_LIMEWASH_PAGE.marqueeWords;
  const valuesStrip = Array.isArray(data.valuesStrip) ? data.valuesStrip : DEFAULT_LIMEWASH_PAGE.valuesStrip;
  const processSteps = Array.isArray(data.processSteps) ? data.processSteps : DEFAULT_LIMEWASH_PAGE.processSteps;
  const galleryProjects = Array.isArray(data.galleryProjects) ? data.galleryProjects : (DEFAULT_LIMEWASH_PAGE.galleryProjects || []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F3F2', paddingBottom: '10px' }}>
          <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#222222' }}>1. HERO HEADLINE, SUBTITLE &amp; MARQUEE</h4>
          <button type="button" onClick={() => onSave('Limewash Specialist Page')} style={saveBtnStyle}>
            Save Limewash Page
          </button>
        </div>
        <Field label="Hero Main Title" value={data.heroTitle} onChange={(v) => updateField('heroTitle', v)} />
        <Field label="Hero Bottom Bar Heading" value={data.heroSubtitle} onChange={(v) => updateField('heroSubtitle', v)} />
        <Field label="Hero Lead Copy" value={data.heroLead} onChange={(v) => updateField('heroLead', v)} multiline />
        <Field
          label="Marquee Ticker Words (comma separated)"
          value={marqueeWords.join(', ')}
          onChange={(v) => updateField('marqueeWords', v.split(',').map((s) => s.trim()).filter(Boolean))}
        />
      </div>

      <div style={cardStyle}>
        <h4 style={cardHeaderStyle}>2. INTERACTIVE MINERAL TONE SWATCHES (7 SHADES)</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {tones.map((t, idx) => {
            const hex = Array.isArray(t) ? t[0] : (t.hex || '#8F9C95');
            const label = Array.isArray(t) ? t[1] : (t.label || '');
            return (
              <div key={idx} style={{ background: '#F9F9F9', padding: '10px 12px', borderRadius: '10px', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="color"
                  value={hex}
                  onChange={(e) => {
                    const next = tones.map((item, i) => (i === idx ? { hex: e.target.value, label } : item));
                    updateField('tones', next);
                  }}
                  style={{ width: '38px', height: '36px', border: '1px solid #D1D5DB', borderRadius: '6px', cursor: 'pointer', padding: 0 }}
                />
                <div style={{ flex: 1 }}>
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => {
                      const next = tones.map((item, i) => (i === idx ? { hex, label: e.target.value } : item));
                      updateField('tones', next);
                    }}
                    style={inputStyle}
                    placeholder="Tone Name"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={cardStyle}>
        <h4 style={cardHeaderStyle}>3. INTRODUCTION – PIONEERING LIMEWASH PAINTING IN LONDON</h4>

        <Field
          label="Introduction Heading"
          value={data.introHeading ?? 'INTRODUCTION – PIONEERING LIMEWASH PAINTING IN LONDON'}
          onChange={(v) => updateField('introHeading', v)}
        />
        <Field
          label="Introduction Paragraphs (one paragraph per line)"
          value={
            Array.isArray(data.introParagraphs)
              ? data.introParagraphs.join('\n')
              : 'At AR Matt & Gloss Decorators, we are passionate about bringing the timeless beauty of limewash painting to modern interiors. As pioneers in limewash painting and decorative finishes in London, we are proud to introduce a specialist approach that combines traditional craftsmanship, contemporary design and exceptional attention to detail.\nLimewash is more than just a paint finish. It is an art that transforms ordinary walls into beautiful, character-filled surfaces, creating a unique atmosphere through natural tonal variations, subtle movement and distinctive texture.\nWhether you are looking to create a luxurious living room, an elegant bedroom, a sophisticated reception area or a striking feature wall, our specialist limewash application can help bring your vision to life.\nOur ambition is simple: to make exceptional limewash finishes accessible to homeowners, designers and businesses throughout London, Greater London and Surrey.'
          }
          onChange={(v) => updateField('introParagraphs', v.split('\n').filter((p) => p.trim().length > 0))}
          multiline
        />
      </div>

      <div style={cardStyle}>
        <h4 style={cardHeaderStyle}>4. GALLERY, ROOM SPACES, PROCESS &amp; QUOTE CTA</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Field label="Gallery Eyebrow" value={data.galleryEyebrow} onChange={(v) => updateField('galleryEyebrow', v)} />
          <Field label="Gallery Title" value={data.galleryTitle} onChange={(v) => updateField('galleryTitle', v)} />
        </div>
        <Field label="Gallery Lead" value={data.galleryLead} onChange={(v) => updateField('galleryLead', v)} multiline />

        {/* Limewash Gallery Photos Editor */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', paddingTop: '10px', borderTop: '1px solid #F1F3F2' }}>
          <h5 style={{ margin: 0, fontSize: '0.82rem', fontWeight: 800, color: '#222222', textTransform: 'uppercase' }}>
            Gallery Transformation Photos ({galleryProjects.length} Photos)
          </h5>
          <button
            type="button"
            style={addBtnStyle}
            onClick={() => updateField('galleryProjects', [...galleryProjects, { title: 'Living Room', cat: 'Living Room', url: '' }])}
          >
            + Add Photo
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {galleryProjects.map((gp, idx) => (
            <div key={idx} style={{ background: '#F9F9F9', padding: '12px', borderRadius: '10px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748b' }}>PHOTO {idx + 1}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {galleryProjects.length > 1 && (
                    <select
                      aria-label={`Move photo ${idx + 1} to position`}
                      value={idx + 1}
                      onChange={(e) => {
                        const targetIdx = Number(e.target.value) - 1;
                        if (Number.isNaN(targetIdx) || targetIdx < 0 || targetIdx >= galleryProjects.length || targetIdx === idx) return;
                        const next = [...galleryProjects];
                        const [moved] = next.splice(idx, 1);
                        next.splice(targetIdx, 0, moved);
                        updateField('galleryProjects', next);
                      }}
                      style={{
                        padding: '3px 6px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#334155',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {galleryProjects.map((_, posIdx) => (
                        <option key={posIdx} value={posIdx + 1}>
                          #{posIdx + 1}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    disabled={idx === 0}
                    title="Move up"
                    onClick={() => {
                      if (idx === 0) return;
                      const next = [...galleryProjects];
                      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                      updateField('galleryProjects', next);
                    }}
                    style={{
                      padding: '3px 7px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: idx === 0 ? '#f1f5f9' : '#ffffff',
                      color: idx === 0 ? '#94a3b8' : '#334155',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      cursor: idx === 0 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={idx === galleryProjects.length - 1}
                    title="Move down"
                    onClick={() => {
                      if (idx === galleryProjects.length - 1) return;
                      const next = [...galleryProjects];
                      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                      updateField('galleryProjects', next);
                    }}
                    style={{
                      padding: '3px 7px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: idx === galleryProjects.length - 1 ? '#f1f5f9' : '#ffffff',
                      color: idx === galleryProjects.length - 1 ? '#94a3b8' : '#334155',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      cursor: idx === galleryProjects.length - 1 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    ↓
                  </button>
                  {galleryProjects.length > 1 && (
                    <button
                      type="button"
                      style={removeBtnStyle}
                      onClick={() => updateField('galleryProjects', galleryProjects.filter((_, i) => i !== idx))}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <Field
                  label="Room Title"
                  value={gp.title}
                  onChange={(v) =>
                    updateField('galleryProjects', galleryProjects.map((it, i) => (i === idx ? { ...it, title: v } : it)))
                  }
                />
                <Field
                  label="Category Filter"
                  value={gp.cat}
                  onChange={(v) =>
                    updateField('galleryProjects', galleryProjects.map((it, i) => (i === idx ? { ...it, cat: v } : it)))
                  }
                />
              </div>
              <ImageUploadField
                label="Transformation Photo"
                value={gp.url || ''}
                onChange={(newUrl) =>
                  updateField('galleryProjects', galleryProjects.map((it, i) => (i === idx ? { ...it, url: newUrl } : it)))
                }
              />
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
          <Field label="Spaces Eyebrow" value={data.spacesEyebrow} onChange={(v) => updateField('spacesEyebrow', v)} />
          <Field label="Spaces Title Line 1" value={data.spacesTitleLine1} onChange={(v) => updateField('spacesTitleLine1', v)} />
          <Field label="Spaces Title Italic" value={data.spacesTitleEm} onChange={(v) => updateField('spacesTitleEm', v)} />
        </div>
        <Field label="Spaces Lead" value={data.spacesLead} onChange={(v) => updateField('spacesLead', v)} multiline />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {spaces.map((sp, idx) => {
            const title = Array.isArray(sp) ? sp[0] : (sp.title || '');
            const desc = Array.isArray(sp) ? sp[1] : (sp.desc || '');
            return (
              <div key={idx} style={{ background: '#F9F9F9', padding: '10px 12px', borderRadius: '10px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <Field
                  label={`Space ${idx + 1} Name`}
                  value={title}
                  onChange={(v) => updateField('spaces', spaces.map((it, i) => (i === idx ? { title: v, desc } : it)))}
                />
                <Field
                  label={`Space ${idx + 1} Focus Description`}
                  value={desc}
                  onChange={(v) => updateField('spaces', spaces.map((it, i) => (i === idx ? { title, desc: v } : it)))}
                  multiline
                />
              </div>
            );
          })}
        </div>
        <Field label="Spaces Smallprint" value={data.spacesSmallprint} onChange={(v) => updateField('spacesSmallprint', v)} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Field label="Process Eyebrow" value={data.processEyebrow} onChange={(v) => updateField('processEyebrow', v)} />
          <Field label="Process Heading" value={data.processTitle} onChange={(v) => updateField('processTitle', v)} />
        </div>
        <Field label="Process Lead" value={data.processLead} onChange={(v) => updateField('processLead', v)} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {processSteps.map((st, idx) => (
            <div key={idx} style={{ background: '#F9F9F9', padding: '10px 12px', borderRadius: '10px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <Field
                label={`Process Step ${idx + 1}`}
                value={st.title}
                onChange={(v) => updateField('processSteps', processSteps.map((it, i) => (i === idx ? { ...it, title: v } : it)))}
              />
              <Field
                label="Description"
                value={st.desc}
                onChange={(v) => updateField('processSteps', processSteps.map((it, i) => (i === idx ? { ...it, desc: v } : it)))}
              />
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
          <Field label="Quote Eyebrow" value={data.quoteEyebrow} onChange={(v) => updateField('quoteEyebrow', v)} />
          <Field label="Quote Title Prefix" value={data.quoteTitlePrefix} onChange={(v) => updateField('quoteTitlePrefix', v)} />
          <Field label="Quote Highlight Word" value={data.quoteTitleHighlight} onChange={(v) => updateField('quoteTitleHighlight', v)} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
          <Field label="Quote Title Suffix" value={data.quoteTitleSuffix} onChange={(v) => updateField('quoteTitleSuffix', v)} />
          <Field label="Quote Lead" value={data.quoteLead} onChange={(v) => updateField('quoteLead', v)} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => onSave('Limewash Specialist Page')} style={saveBtnStyle}>
            Save &amp; Publish Limewash Page
          </button>
        </div>
      </div>
    </div>
  );
}

export function PortfolioPageEditor({ settings, setSettings, onSave }) {
  const { data, updateField } = useSectionUpdater(settings, setSettings, 'portfolioPage', DEFAULT_PORTFOLIO_PAGE);

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F3F2', paddingBottom: '10px' }}>
        <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#222222' }}>PORTFOLIO PAGE DYNAMIC CONTENT &amp; HEADINGS</h4>
        <button type="button" onClick={() => onSave('Portfolio Page')} style={saveBtnStyle}>
          Save Portfolio Copy
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px' }}>
        <Field label="Eyebrow" value={data.eyebrow} onChange={(v) => updateField('eyebrow', v)} />
        <Field label="Title Prefix" value={data.titlePrefix} onChange={(v) => updateField('titlePrefix', v)} />
        <Field label="Title Italic" value={data.titleEm} onChange={(v) => updateField('titleEm', v)} />
        <Field label="Title Suffix" value={data.titleSuffix} onChange={(v) => updateField('titleSuffix', v)} />
      </div>
      <Field label="Hero Lead Copy" value={data.lead} onChange={(v) => updateField('lead', v)} multiline />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
        <Field label="Stat 1 Value" value={data.stat1Value} onChange={(v) => updateField('stat1Value', v)} />
        <Field label="Stat 1 Label" value={data.stat1Label} onChange={(v) => updateField('stat1Label', v)} />
        <Field label="Stat 2 Value" value={data.stat2Value} onChange={(v) => updateField('stat2Value', v)} />
        <Field label="Stat 2 Label" value={data.stat2Label} onChange={(v) => updateField('stat2Label', v)} />
        <Field label="Stat 3 Value" value={data.stat3Value} onChange={(v) => updateField('stat3Value', v)} />
        <Field label="Stat 3 Label" value={data.stat3Label} onChange={(v) => updateField('stat3Label', v)} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
        <Field label="Project Card Helper Text" value={data.cardDescription} onChange={(v) => updateField('cardDescription', v)} />
        <Field label="Project Card CTA Button" value={data.cardCtaText} onChange={(v) => updateField('cardCtaText', v)} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
        <Field label="Quote Eyebrow" value={data.quoteEyebrow} onChange={(v) => updateField('quoteEyebrow', v)} />
        <Field label="Quote Title Prefix" value={data.quoteTitlePrefix} onChange={(v) => updateField('quoteTitlePrefix', v)} />
        <Field label="Quote Title Italic" value={data.quoteTitleEm} onChange={(v) => updateField('quoteTitleEm', v)} />
      </div>
      <Field label="Quote Lead Copy" value={data.quoteLead} onChange={(v) => updateField('quoteLead', v)} multiline />
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" onClick={() => onSave('Portfolio Page')} style={saveBtnStyle}>
          Save &amp; Publish Portfolio Page
        </button>
      </div>
    </div>
  );
}

export function ContactPageEditor({ settings, setSettings, onSave }) {
  const { data, updateField } = useSectionUpdater(settings, setSettings, 'contactPage', DEFAULT_CONTACT_PAGE);
  const areasList = Array.isArray(data.areasList) ? data.areasList : DEFAULT_CONTACT_PAGE.areasList;

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F3F2', paddingBottom: '10px' }}>
        <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#222222' }}>CONTACT PAGE DYNAMIC COPY &amp; HOURS</h4>
        <button type="button" onClick={() => onSave('Contact Page')} style={saveBtnStyle}>
          Save Contact Page
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px' }}>
        <Field label="Watermark Text" value={data.bgText} onChange={(v) => updateField('bgText', v)} />
        <Field label="Eyebrow" value={data.eyebrow} onChange={(v) => updateField('eyebrow', v)} />
        <Field label="Title Prefix" value={data.titlePrefix} onChange={(v) => updateField('titlePrefix', v)} />
        <Field label="Title Highlight" value={data.titleHighlight} onChange={(v) => updateField('titleHighlight', v)} />
      </div>
      <Field label="Hero Lead Copy" value={data.lead} onChange={(v) => updateField('lead', v)} multiline />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
        <Field label="Mon–Fri Hours" value={data.hoursMondayFriday} onChange={(v) => updateField('hoursMondayFriday', v)} />
        <Field label="Saturday Hours" value={data.hoursSaturday} onChange={(v) => updateField('hoursSaturday', v)} />
        <Field label="Sunday Hours" value={data.hoursSunday} onChange={(v) => updateField('hoursSunday', v)} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Field label="Form Title" value={data.formTitle} onChange={(v) => updateField('formTitle', v)} />
        <Field label="Form Footer Note" value={data.formNote} onChange={(v) => updateField('formNote', v)} />
      </div>
      <Field label="Form Intro Copy" value={data.formLead} onChange={(v) => updateField('formLead', v)} multiline />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Field label="Areas Eyebrow" value={data.areasEyebrow} onChange={(v) => updateField('areasEyebrow', v)} />
        <Field label="Areas Heading" value={data.areasTitle} onChange={(v) => updateField('areasTitle', v)} />
      </div>
      <Field label="Areas Lead" value={data.areasLead} onChange={(v) => updateField('areasLead', v)} multiline />
      <Field
        label="Covered Regions (comma separated)"
        value={areasList.join(', ')}
        onChange={(v) => updateField('areasList', v.split(',').map((s) => s.trim()).filter(Boolean))}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" onClick={() => onSave('Contact Page')} style={saveBtnStyle}>
          Save &amp; Publish Contact Page
        </button>
      </div>
    </div>
  );
}

export function TestimonialsPageEditor({ settings, setSettings, onSave }) {
  const { data, updateField } = useSectionUpdater(settings, setSettings, 'testimonialsPage', DEFAULT_TESTIMONIALS_PAGE);
  const phrases = Array.isArray(data.phrases) ? data.phrases : DEFAULT_TESTIMONIALS_PAGE.phrases;

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F3F2', paddingBottom: '10px' }}>
        <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#222222' }}>TESTIMONIALS PAGE DYNAMIC CONTENT</h4>
        <button type="button" onClick={() => onSave('Testimonials Page')} style={saveBtnStyle}>
          Save Testimonials Copy
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px' }}>
        <Field label="Eyebrow" value={data.eyebrow} onChange={(v) => updateField('eyebrow', v)} />
        <Field label="Title Prefix" value={data.titlePrefix} onChange={(v) => updateField('titlePrefix', v)} />
        <Field label="Title Highlight" value={data.titleHighlight} onChange={(v) => updateField('titleHighlight', v)} />
        <Field label="Title Suffix" value={data.titleSuffix} onChange={(v) => updateField('titleSuffix', v)} />
      </div>
      <Field label="Hero Lead" value={data.lead} onChange={(v) => updateField('lead', v)} multiline />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
        <Field label="Stat 1 Value" value={data.stat1Value} onChange={(v) => updateField('stat1Value', v)} />
        <Field label="Stat 1 Label" value={data.stat1Label} onChange={(v) => updateField('stat1Label', v)} />
        <Field label="Stat 2 Value" value={data.stat2Value} onChange={(v) => updateField('stat2Value', v)} />
        <Field label="Stat 2 Label" value={data.stat2Label} onChange={(v) => updateField('stat2Label', v)} />
        <Field label="Stat 3 Value" value={data.stat3Value} onChange={(v) => updateField('stat3Value', v)} />
        <Field label="Stat 3 Label" value={data.stat3Label} onChange={(v) => updateField('stat3Label', v)} />
      </div>
      <Field
        label="Marquee Phrases (comma separated)"
        value={phrases.join(', ')}
        onChange={(v) => updateField('phrases', v.split(',').map((s) => s.trim()).filter(Boolean))}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Field label="Review Wall Eyebrow" value={data.wallEyebrow} onChange={(v) => updateField('wallEyebrow', v)} />
        <Field label="Review Wall Heading" value={data.wallTitle} onChange={(v) => updateField('wallTitle', v)} />
      </div>
      <Field label="Review Wall Lead" value={data.wallLead} onChange={(v) => updateField('wallLead', v)} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <Field label="Areas Eyebrow" value={data.areasEyebrow} onChange={(v) => updateField('areasEyebrow', v)} />
        <Field label="Areas Heading" value={data.areasTitle} onChange={(v) => updateField('areasTitle', v)} />
      </div>
      <Field label="Areas Lead" value={data.areasLead} onChange={(v) => updateField('areasLead', v)} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
        <Field label="Quote Eyebrow" value={data.quoteEyebrow} onChange={(v) => updateField('quoteEyebrow', v)} />
        <Field label="Quote Title Prefix" value={data.quoteTitlePrefix} onChange={(v) => updateField('quoteTitlePrefix', v)} />
        <Field label="Quote Title Italic" value={data.quoteTitleEm} onChange={(v) => updateField('quoteTitleEm', v)} />
      </div>
      <Field label="Quote Lead" value={data.quoteLead} onChange={(v) => updateField('quoteLead', v)} />
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" onClick={() => onSave('Testimonials Page')} style={saveBtnStyle}>
          Save &amp; Publish Testimonials Page
        </button>
      </div>
    </div>
  );
}
