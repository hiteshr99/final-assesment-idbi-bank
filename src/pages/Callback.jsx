import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, merchantApi } from '../services/api.js';
import { useAuth } from '../store/AuthContext.jsx';
import { IDBIWordmark, Spinner, Alert } from '../components/UI.jsx';

export default function Callback() {
  const navigate = useNavigate();
  const { setUser, selectVpa, fetchMerchant } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const { payload } = await authApi.handleCallback();
        if (cancelled) return;

        // Seed auth context
        setUser(payload);

        // Auto-select VPA if present in token
        const vpa = payload?.vpa_id || payload?.user_name || payload?.preferred_username || '';
        if (vpa) {
          selectVpa(vpa);
          fetchMerchant(vpa); // non-blocking
        }

        navigate('/dashboard', { replace: true });
      } catch (err) {
        if (!cancelled) setError(err.message || 'Authentication failed. Please try again.');
      }
    };
    run();
    return () => { cancelled = true; };
  }, []);

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', flexDirection: 'column', gap: 20, padding: 24,
    }}>
      <IDBIWordmark height={32} />

      {error ? (
        <div style={{ maxWidth: 420, width: '100%', textAlign: 'center' }}>
          <Alert type="error" style={{ marginBottom: 20 }}>{error}</Alert>
          <button onClick={() => navigate('/login', { replace: true })}
            style={{ background: 'var(--teal)', color: 'white', border: 'none', borderRadius: 8,
              padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)' }}>
            Back to Login
          </button>
        </div>
      ) : (
        <>
          <Spinner size={36} />
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>
            Completing sign-in…
          </p>
        </>
      )}
    </div>
  );
}
