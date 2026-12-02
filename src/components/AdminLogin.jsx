'use client';
import React, { useState } from 'react';
import Link from 'next/link';

export default function AdminLogin({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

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
        if (onLoginSuccess) {
          onLoginSuccess(data.user);
        }
      } else {
        setError(data.error || 'Invalid credentials. Please try again.');
        setShake(true);
        setTimeout(() => setShake(false), 500);
      }
    } catch (err) {
      setError('Connection failed. Please verify your network.');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        background: 'radial-gradient(ellipse at 50% 25%, #183329 0%, #0d1a15 60%, #060c0a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        position: 'relative',
        fontFamily: "'Poppins', system-ui, -apple-system, sans-serif",
        color: '#1e293b',
        boxSizing: 'border-box',
      }}
    >
      <style>{`
        @keyframes loginCardShake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }
        .login-shake {
          animation: loginCardShake 0.4s ease-in-out;
        }
        .login-input:focus {
          border-color: #d97706 !important;
          box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.2) !important;
          outline: none;
        }
      `}</style>

      {/* Background Decorative Glow */}
      <div
        style={{
          position: 'absolute',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 198, 46, 0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
          top: '20%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />

      <div
        className={shake ? 'login-shake' : ''}
        style={{
          width: '100%',
          maxWidth: '430px',
          background: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          padding: '42px 36px',
          position: 'relative',
          zIndex: 2,
          boxSizing: 'border-box',
        }}
      >
        {/* Header Branding */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              margin: '0 auto 16px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #b45309 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              color: '#ffffff',
              fontSize: '1.45rem',
              letterSpacing: '-0.02em',
              boxShadow: '0 8px 20px rgba(217, 119, 6, 0.4)',
            }}
          >
            AR
          </div>

          <div
            style={{
              display: 'inline-block',
              background: '#fef3c7',
              color: '#92400e',
              fontSize: '0.68rem',
              fontWeight: 800,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              padding: '3px 10px',
              borderRadius: '999px',
              marginBottom: '8px',
            }}
          >
            Secure Admin Portal
          </div>

          <h2
            style={{
              margin: '0 0 6px',
              fontSize: '1.4rem',
              fontWeight: 800,
              color: '#0f172a',
              letterSpacing: '-0.02em',
            }}
          >
            AR Matt &amp; Gloss
          </h2>
          <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
            Enter your credentials to manage your website
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              marginBottom: '20px',
              padding: '12px 14px',
              borderRadius: '10px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              fontSize: '0.82rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <span style={{ fontSize: '1rem' }}>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} suppressHydrationWarning style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '0.76rem',
                fontWeight: 700,
                color: '#334155',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                marginBottom: '6px',
              }}
            >
              Username
            </label>
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="login-input"
              suppressHydrationWarning
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '10px',
                border: '1.5px solid #cbd5e1',
                background: '#f8fafc',
                fontSize: '0.92rem',
                fontWeight: 600,
                color: '#0f172a',
                boxSizing: 'border-box',
                transition: 'all 0.2s',
              }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  color: '#334155',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#d97706',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="login-input"
                suppressHydrationWarning
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid #cbd5e1',
                  background: '#f8fafc',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  color: '#0f172a',
                  boxSizing: 'border-box',
                  transition: 'all 0.2s',
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            suppressHydrationWarning
            style={{
              marginTop: '8px',
              width: '100%',
              padding: '13px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #12251F 0%, #1c3830 100%)',
              color: '#ffffff',
              fontSize: '0.92rem',
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 12px rgba(18, 37, 31, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'transform 0.15s, background 0.15s',
              opacity: loading ? 0.8 : 1,
            }}
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <span>→</span>
              </>
            )}
          </button>
        </form>

        {/* Credentials Info Box */}
        <div
          style={{
            marginTop: '24px',
            padding: '12px',
            borderRadius: '10px',
            background: '#f8fafc',
            border: '1px dashed #cbd5e1',
            textAlign: 'center',
            fontSize: '0.74rem',
            color: '#64748b',
          }}
        >
          <div>
            Default login:{' '}
            <strong style={{ color: '#0f172a' }}>admin</strong> /{' '}
            <strong style={{ color: '#0f172a' }}>admin123</strong>
          </div>
          <div style={{ marginTop: '2px', fontSize: '0.7rem', color: '#94a3b8' }}>
            (Configurable via ADMIN_USERNAME &amp; ADMIN_PASSWORD)
          </div>
        </div>

        {/* Back to Site */}
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <Link
            href="/"
            style={{
              fontSize: '0.78rem',
              fontWeight: 600,
              color: '#475569',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>←</span>
            <span>Return to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
