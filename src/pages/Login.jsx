import React, { useState } from 'react';
import { IDBIWordmark, Button, Alert } from '../components/UI.jsx';
import { authApi } from '../services/api.js';

const Background = () => (
  <div style={{
    position: 'fixed', inset: 0, zIndex: 0, overflow: 'hidden',
    background: 'linear-gradient(145deg, #004d40 0%, #00695c 35%, #00897b 60%, #e85c1e 100%)',
  }}>
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 70% at 25% 35%, rgba(255,255,255,0.08) 0%, transparent 70%)' }} />
    <svg style={{ position: 'absolute', bottom: -60, left: -60, opacity: 0.07 }} width={500} height={480} viewBox="0 0 500 480">
      <circle cx={120} cy={360} r={280} fill="white" />
    </svg>
    <svg style={{ position: 'absolute', top: -80, right: -80, opacity: 0.06 }} width={460} height={440} viewBox="0 0 460 440">
      <circle cx={340} cy={100} r={260} fill="white" />
    </svg>
    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(60deg, transparent, transparent 50px, rgba(255,255,255,0.013) 50px, rgba(255,255,255,0.013) 100px)' }} />
  </div>
);

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const handleLogin = async () => {
    setError(''); setLoading(true);
    try {
      await authApi.startLoginRedirect();
      // Browser navigates away to Authentik — nothing after this runs
    } catch (err) {
      setError(err.message || 'Failed to start login. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <Background />

      <div className="animate-scale" style={{
        position: 'relative', zIndex: 1, background: 'white',
        borderRadius: 22, boxShadow: '0 32px 80px rgba(0,0,0,0.26)',
        padding: '44px 40px 36px', width: '100%', maxWidth: 420, textAlign: 'center',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
          <IDBIWordmark height={34} />
        </div>

        <h2 style={{ fontSize: 21, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 8px' }}>
          Merchant Banking Portal
        </h2>
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', margin: '0 0 32px', lineHeight: 1.5 }}>
          Sign in with your IDBI credentials to access your merchant dashboard.
        </p>

        {error && <Alert type="error" style={{ marginBottom: 20, textAlign: 'left' }}>{error}</Alert>}

        <Button fullWidth size="lg" loading={loading} onClick={handleLogin}
          icon={!loading && (
            <svg width="18" height="18" viewBox="0 0 80 80" fill="none">
              <circle cx="40" cy="40" r="40" fill="white" opacity="0.25"/>
              <circle cx="40" cy="25" r="9"  fill="white"/>
              <path d="M22 58 Q40 34 58 58" stroke="white" strokeWidth="6" fill="none" strokeLinecap="round"/>
            </svg>
          )}>
          Login with IDBI Bank
        </Button>

        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '18px 0 0', lineHeight: 1.5 }}>
          You will be redirected to the IDBI secure login page.
        </p>

        <div style={{ marginTop: 28, paddingTop: 18, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'center', gap: 22 }}>
          {['Terms and Conditions', 'Privacy Policy', 'CA Privacy Notice'].map(t => (
            <a key={t} href="#!" onClick={e => e.preventDefault()} style={{ fontSize: 11.5, color: 'var(--text-muted)', textDecoration: 'none' }}>{t}</a>
          ))}
        </div>
      </div>
    </div>
  );
}
