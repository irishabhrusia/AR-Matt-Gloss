'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { User, Lock } from 'lucide-react';

export default function AdminLogin({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgotHint, setShowForgotHint] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('ar_admin_remembered_user');
      if (savedUser) {
        setUsername(savedUser);
        setRememberMe(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const data = await res.json();
      if (data.success) {
        try {
          if (rememberMe) {
            localStorage.setItem('ar_admin_remembered_user', username.trim());
          } else {
            localStorage.removeItem('ar_admin_remembered_user');
          }
        } catch {
          // Ignore storage access errors
        }
        if (onLoginSuccess) {
          onLoginSuccess(data.user);
        }
      } else {
        setError(data.error || 'Invalid credentials. Please try again.');
        setShake(true);
        setTimeout(() => setShake(false), 500);
      }
    } catch {
      setError('Connection failed. Please verify your network.');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="ar-login-root"
      style={{
        minHeight: '100vh',
        width: '100vw',
        background: 'linear-gradient(155deg, #F5F6F5 0%, #EAECEB 58%, #E1E3E2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Poppins', system-ui, -apple-system, sans-serif",
        color: '#222222',
        boxSizing: 'border-box',
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap');

        @keyframes loginCardShake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }
        @keyframes loginSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .login-shake {
          animation: loginCardShake 0.4s ease-in-out;
        }
        .login-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.35);
          border-top-color: #FFFFFF;
          border-radius: 50%;
          animation: loginSpin 0.7s linear infinite;
          flex-shrink: 0;
        }
        .ar-login-input {
          width: 100%;
          height: 48px;
          padding: 0 14px 0 42px;
          border-radius: 12px;
          border: 1px solid #E2E4E3;
          background: #F9F9F9;
          font-size: 0.88rem;
          font-weight: 500;
          color: #222222;
          box-sizing: border-box;
          transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
          font-family: inherit;
        }
        .ar-login-input::placeholder {
          color: #6B7280;
          font-weight: 400;
        }
        .ar-login-input:focus {
          border-color: #5C5E5D !important;
          background: #FFFFFF !important;
          box-shadow: 0 0 0 3px rgba(72, 74, 73, 0.1) !important;
          outline: none;
        }
        .ar-login-submit:hover:not(:disabled) {
          filter: brightness(1.06);
          transform: translateY(-1px);
        }
        .ar-login-submit:active:not(:disabled) {
          transform: translateY(0);
        }
      `}</style>

      {/* Right Diagonal Gloss Half */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: 'polygon(58% 0, 100% 0, 100% 100%, 45% 100%)',
          background: 'linear-gradient(135deg, #626463 0%, #484A49 42%, #292B2A 100%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 72% 18%, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.04) 38%, transparent 68%)',
          }}
        />
      </div>

      {/* Architectural Corner Micro-Labels */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '28px',
          left: '36px',
          fontSize: '0.72rem',
          fontWeight: 600,
          letterSpacing: '0.24em',
          color: '#505050',
          userSelect: 'none',
          zIndex: 1,
        }}
      >
        MATT
      </span>
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: '28px',
          right: '36px',
          fontSize: '0.72rem',
          fontWeight: 700,
          letterSpacing: '0.24em',
          color: 'rgba(255, 255, 255, 0.9)',
          userSelect: 'none',
          zIndex: 1,
        }}
      >
        GLOSS
      </span>

      {/* Centered Floating White Card */}
      <div
        className={shake ? 'login-shake' : ''}
        style={{
          width: '100%',
          maxWidth: '410px',
          background: '#FFFFFF',
          borderRadius: '28px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.16), 0 4px 16px rgba(0, 0, 0, 0.05)',
          padding: '44px 36px 36px',
          position: 'relative',
          zIndex: 2,
          boxSizing: 'border-box',
        }}
      >
        {/* Top AR Emblem & Brand Title */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              width: '58px',
              height: '58px',
              margin: '0 auto 18px',
              borderRadius: '16px',
              background: 'linear-gradient(180deg, #7C7E7D 0%, #484A49 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              color: '#FFFFFF',
              fontSize: '1.25rem',
              letterSpacing: '0.02em',
              boxShadow: '0 10px 22px rgba(0, 0, 0, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.35)',
            }}
          >
            AR
          </div>

          <h2
            style={{
              margin: '0 0 6px',
              fontFamily: "'Playfair Display', 'Didot', 'Bodoni MT', 'Book Antiqua', Georgia, serif",
              fontSize: '1.78rem',
              fontWeight: 700,
              color: '#1D1E1E',
              letterSpacing: '-0.01em',
              lineHeight: 1.2,
            }}
          >
            AR Matt &amp; Gloss
          </h2>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#5A5C5B', fontWeight: 400 }}>
            Admin sign in
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              marginBottom: '18px',
              padding: '10px 14px',
              borderRadius: '10px',
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              fontSize: '0.8rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <span
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                background: '#FEE2E2',
                color: '#B91C1C',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.72rem',
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              !
            </span>
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} suppressHydrationWarning style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <User
              size={16}
              style={{
                position: 'absolute',
                left: '14px',
                color: '#6B7280',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              aria-label="Username"
              className="ar-login-input"
              suppressHydrationWarning
            />
          </div>

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Lock
              size={16}
              style={{
                position: 'absolute',
                left: '14px',
                color: '#6B7280',
                pointerEvents: 'none',
              }}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              aria-label="Password"
              className="ar-login-input"
              suppressHydrationWarning
              style={{ paddingRight: '58px' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              style={{
                position: 'absolute',
                right: '14px',
                background: 'none',
                border: 'none',
                color: '#222222',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                padding: '4px',
                fontFamily: 'inherit',
              }}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {/* Remember Me & Forgot Password Row */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              margin: '4px 0 6px',
              fontSize: '0.8rem',
            }}
          >
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                color: '#505050',
                cursor: 'pointer',
                userSelect: 'none',
              }}
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{
                  width: '15px',
                  height: '15px',
                  accentColor: '#484A49',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  margin: 0,
                }}
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              onClick={() => setShowForgotHint((v) => !v)}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: '#1D1E1E',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              Forgot password?
            </button>
          </div>

          {showForgotHint && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                background: '#F4F5F4',
                border: '1px solid #E5E7EB',
                fontSize: '0.75rem',
                color: '#505050',
                textAlign: 'center',
                lineHeight: 1.5,
              }}
            >
              Admin credentials are configured via <code style={{ fontWeight: 700 }}>ADMIN_USERNAME</code> &amp;{' '}
              <code style={{ fontWeight: 700 }}>ADMIN_PASSWORD</code> environment variables.
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            suppressHydrationWarning
            className="ar-login-submit"
            style={{
              marginTop: '4px',
              width: '100%',
              height: '50px',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(180deg, #5C5E5D 0%, #383A39 100%)',
              color: '#FFFFFF',
              fontSize: '0.92rem',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 10px 22px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              transition: 'transform 0.15s ease, filter 0.15s ease',
              opacity: loading ? 0.78 : 1,
              fontFamily: 'inherit',
            }}
          >
            {loading ? (
              <>
                <span className="login-spinner" aria-hidden="true" />
                <span>Authenticating...</span>
              </>
            ) : (
              'Sign in to dashboard'
            )}
          </button>
        </form>

        {/* Footer Return Link */}
        <div style={{ textAlign: 'center', marginTop: '22px' }}>
          <Link
            href="/"
            style={{
              fontSize: '0.8rem',
              fontWeight: 500,
              color: '#646464',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>←</span>
            <span>Return to public website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
