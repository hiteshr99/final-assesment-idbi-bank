import React, { useState, useEffect } from 'react';
import { useAuth } from '../store/AuthContext.jsx';
import { merchantApi } from '../services/api.js';
import { Card, Button, Select, Alert, Spinner, Modal, SuccessScreen, PageHeader } from '../components/UI.jsx';

export default function Language() {
  const { merchant, selectedVpa } = useAuth();
  const vpa = selectedVpa || merchant?.vpa_id || '';
  const tid = merchant?.serial_number || merchant?.terminal_id || '';

  const [languages,   setLanguages]   = useState([]);
  const [currentLang, setCurrentLang] = useState('');
  const [selectedLang,setSelectedLang]= useState('');
  const [loadingLang, setLoadingLang] = useState(false);
  const [updating,    setUpdating]    = useState(false);
  const [error,       setError]       = useState('');
  const [success,     setSuccess]     = useState(false);

  useEffect(() => { loadLanguages(); }, []);
  useEffect(() => { if (tid) loadCurrentLang(); }, [tid]);

  const loadLanguages = async () => {
    try {
      const res  = await merchantApi.fetchAllLanguages();
      const data = res.data?.data || [];
      setLanguages(
        (data.length ? data : ['HINDI','ENGLISH','KANNADA','MALAYALAM','TAMIL','BENGALI','TELUGU','MARATHI','GUJARATI','ODIA'])
          .map(l => ({ value: l, label: l.charAt(0) + l.slice(1).toLowerCase() }))
      );
    } catch {
      setLanguages(['HINDI','ENGLISH','KANNADA','MALAYALAM','TAMIL','BENGALI','TELUGU','MARATHI','GUJARATI','ODIA']
        .map(l => ({ value:l, label: l.charAt(0)+l.slice(1).toLowerCase() })));
    }
  };

  const loadCurrentLang = async () => {
    setLoadingLang(true);
    try {
      const res = await merchantApi.getCurrentLanguage(tid);
      setCurrentLang(res.data?.data || 'ENGLISH');
    } catch { setCurrentLang('ENGLISH'); }
    setLoadingLang(false);
  };

  const handleUpdate = async () => {
    if (!selectedLang) { setError('Please select a language to update.'); return; }
    if (!tid) { setError('Device terminal ID not found. Please contact support.'); return; }
    setError(''); setUpdating(true);
    try {
      await merchantApi.updateLanguage(tid, selectedLang);
      setCurrentLang(selectedLang);
      setSelectedLang('');
      setSuccess(true);
    } catch (e) {
      const msg = e?.response?.data?.statusDesc || e?.response?.data?.message || e.message;
      setError(msg || 'Failed to update language. Please try again.');
    }
    setUpdating(false);
  };

  const successLangLabel = languages.find(l => l.value === currentLang)?.label || currentLang;

  return (
    <div className="animate-fade">
      <PageHeader title="Language Update"/>

      <Card style={{ padding:30, maxWidth:660 }}>
        {error && <Alert type="error" style={{ marginBottom:20 }}>{error}</Alert>}

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:24 }}>
          <ReadonlyField label="VPA ID"               value={vpa}                     />
          <ReadonlyField label="Device Serial Number" value={merchant?.serial_number} mono/>
        </div>

        <div style={{ height:1, background:'var(--border)', marginBottom:24 }}/>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
          {/* Current language */}
          <div>
            <p style={{ fontSize:12.5, fontWeight:600, color:'var(--text-secondary)', marginBottom:6 }}>Current Language</p>
            <div style={{ height:40, border:'1.5px solid var(--border)', borderRadius:8, padding:'0 12px',
              display:'flex', alignItems:'center', background:'var(--bg)', gap:10 }}>
              {loadingLang
                ? <Spinner size={16}/>
                : <>
                    <span style={{ fontSize:18 }}>🌐</span>
                    <span style={{ fontSize:13.5, color:'var(--text-primary)', fontWeight:600 }}>
                      {currentLang ? currentLang.charAt(0) + currentLang.slice(1).toLowerCase() : '—'}
                    </span>
                  </>
              }
            </div>
          </div>

          {/* New language select */}
          <Select
            label="Language Update"
            value={selectedLang}
            onChange={e => setSelectedLang(e.target.value)}
            options={languages}
            placeholder="Select Language Update"
          />
        </div>

        {/* Preview of selected */}
        {selectedLang && (
          <div style={{ marginTop:18, padding:'12px 16px', background:'var(--teal-xlight)',
            borderRadius:8, border:'1px solid var(--teal)', display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:16 }}>↗️</span>
            <span style={{ fontSize:13.5, color:'var(--teal-dark)', fontWeight:600 }}>
              Language will be updated to:{' '}
              <strong>{languages.find(l=>l.value===selectedLang)?.label || selectedLang}</strong>
            </span>
          </div>
        )}

        <div style={{ display:'flex', gap:12, marginTop:28, justifyContent:'flex-end' }}>
          <Button variant="secondary" onClick={() => { setSelectedLang(''); setError(''); }}>Cancel</Button>
          <Button onClick={handleUpdate} loading={updating} disabled={!selectedLang}>Update</Button>
        </div>
      </Card>

      {/* Success modal */}
      <Modal open={success} onClose={() => setSuccess(false)} width={400}>
        <SuccessScreen
          title="Language Update Initiated Successfully!"
          message={`The language update request for "${successLangLabel}" has been initiated. Changes will be applied to your soundbox shortly.`}
          action={<Button fullWidth onClick={() => setSuccess(false)}>Close</Button>}
        />
      </Modal>
    </div>
  );
}

function ReadonlyField({ label, value, mono }) {
  return (
    <div>
      <p style={{ fontSize:12.5, fontWeight:600, color:'var(--text-secondary)', marginBottom:6 }}>{label}</p>
      <div style={{ height:40, border:'1.5px solid var(--border)', borderRadius:8, padding:'0 12px',
        display:'flex', alignItems:'center', background:'var(--bg)',
        fontSize:13.5, color:'var(--text-primary)', fontFamily: mono?'var(--font-mono)':'var(--font)',
        fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
        {value || '—'}
      </div>
    </div>
  );
}
