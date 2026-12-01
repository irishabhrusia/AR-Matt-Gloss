import React from 'react';

export default function BrandLogo() {
  return (
    <div
      className="ar-brand-typography"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        fontFamily: "'Book Antiqua', Palatino, 'Palatino Linotype', Georgia, serif",
        textDecoration: 'none',
        userSelect: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        <span
          className="ar-brand-ar"
          style={{
            fontWeight: 700,
            textTransform: 'uppercase',
            color: '#12251F',
            letterSpacing: '0.025em',
            lineHeight: 1.1,
            marginRight: '7px',
          }}
        >
          AR
        </span>
        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              className="ar-brand-mid"
              style={{
                fontWeight: 700,
                textTransform: 'uppercase',
                color: '#12251F',
                letterSpacing: '0.025em',
                lineHeight: 1.1,
                whiteSpace: 'nowrap',
              }}
            >
              MATT &amp; GL
            </span>
            <div
              className="ar-brand-decorators"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                width: '100%',
                color: '#12251F',
                marginTop: '1.5px',
              }}
            >
              <span>D</span>
              <span>E</span>
              <span>C</span>
              <span>O</span>
              <span>R</span>
              <span>A</span>
              <span>T</span>
              <span>O</span>
              <span>R</span>
              <span>S</span>
            </div>
          </div>
          <span
            className="ar-brand-oss"
            style={{
              fontWeight: 700,
              textTransform: 'uppercase',
              color: '#12251F',
              letterSpacing: '0.025em',
              lineHeight: 1.1,
            }}
          >
            OSS
          </span>
        </div>
      </div>
    </div>
  );
}
