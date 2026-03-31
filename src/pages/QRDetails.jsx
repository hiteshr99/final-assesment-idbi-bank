import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../store/AuthContext.jsx';
import { merchantApi } from '../services/api.js';
import { Card, Button, Input, Modal, SuccessScreen, Alert, Spinner, PageHeader } from '../components/UI.jsx';
import { DownloadIcon } from '../components/UI.jsx';

export default function QRDetails() {
  const { merchant, selectedVpa } = useAuth();
  const [qrType,       setQrType]       = useState('Static');
  const [staticImg,    setStaticImg]    = useState('');
  const [loadingStatic,setLoadingStatic]= useState(false);
  const [amount,       setAmount]       = useState('');
  const [dynamicImg,   setDynamicImg]   = useState('');
  const [loadingDyn,   setLoadingDyn]   = useState(false);
  const [timer,        setTimer]        = useState(0);
  const [paySuccess,   setPaySuccess]   = useState(false);
  const [error,        setError]        = useState('');
  const timerRef = useRef(null);

  const vpa          = selectedVpa || merchant?.vpa_id || '';
  const merchantName = merchant?.merchant_name || 'IDBI Merchant';
  const qrString     = merchant?.qr_string
    || `upi://pay?pa=${vpa}&pn=${encodeURIComponent(merchantName)}&mc=${merchant?.mcc || '5411'}`;

  useEffect(() => {
    if (qrType === 'Static' && vpa) loadStaticQR();
    return () => clearInterval(timerRef.current);
  }, [qrType, vpa]);

  const loadStaticQR = async () => {
    if (!qrString) return;
    setLoadingStatic(true); setError('');
    try {
      const res = await merchantApi.convertQRToBase64(qrString);
      setStaticImg(res.data?.base64Image || '');
    } catch (e) {
      setError('Failed to load QR: ' + (e?.response?.data?.message || e.message));
    }
    setLoadingStatic(false);
  };

  const handleGenerate = async () => {
    if (!amount || isNaN(+amount) || +amount <= 0) { setError('Enter a valid amount greater than 0.'); return; }
    setError(''); setLoadingDyn(true); setDynamicImg(''); clearInterval(timerRef.current);
    const dynQr = `${qrString}&am=${amount}&cu=INR`;
    try {
      const res = await merchantApi.convertQRToBase64(dynQr);
      setDynamicImg(res.data?.base64Image || '');
      setTimer(120);
      timerRef.current = setInterval(() => {
        setTimer(t => {
          if (t <= 1) { clearInterval(timerRef.current); setDynamicImg(''); return 0; }
          return t - 1;
        });
      }, 1000);
    } catch (e) {
      setError('Failed to generate QR: ' + (e?.response?.data?.message || e.message));
    }
    setLoadingDyn(false);
  };

  const resetDynamic = () => {
    setDynamicImg(''); setAmount(''); setTimer(0); clearInterval(timerRef.current);
  };

  const handlePaySuccess = () => {
    setPaySuccess(false); resetDynamic();
  };

  const download = (img, name) => {
    const a = document.createElement('a');
    a.href = `data:image/png;base64,${img}`;
    a.download = `${name}.png`;
    a.click();
  };

  const fmtTimer = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="animate-fade">
      <PageHeader title="QR Details"/>

      {/* Type selector */}
      <Card style={{ padding:'18px 22px', marginBottom:20 }}>
        <p style={{ fontSize:12, fontWeight:700, color:'var(--text-muted)', marginBottom:12,
          textTransform:'uppercase', letterSpacing:'0.06em' }}>Select The Type of QR</p>
        <div style={{ display:'flex', gap:24, alignItems:'center', flexWrap:'wrap' }}>
          {['Static','Dynamic'].map(t => (
            <label key={t} style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer',
              fontSize:14, fontWeight: qrType===t?700:400,
              color: qrType===t?'var(--teal-dark)':'var(--text-secondary)' }}>
              <input type="radio" name="qrtype" value={t} checked={qrType===t}
                onChange={() => { setQrType(t); setError(''); resetDynamic(); }}
                style={{ accentColor:'var(--teal)', width:15, height:15 }}/> {t}
            </label>
          ))}
          {qrType==='Dynamic' && dynamicImg && (
            <Button variant="ghost" size="sm" onClick={resetDynamic}>Reset</Button>
          )}
        </div>
      </Card>

      {error && <Alert type="error" style={{ marginBottom:16 }}>{error}</Alert>}

      {/* ── STATIC QR ── */}
      {qrType === 'Static' && (
        <div style={{ display:'flex', gap:24, flexWrap:'wrap' }}>
          <Card style={{ flex:'1 1 320px', padding:28, display:'flex', flexDirection:'column', alignItems:'center', gap:20 }}>
            {loadingStatic ? (
              <div style={{ padding:60 }}><Spinner size={38}/></div>
            ) : staticImg ? (
              <>
                <QRCard imgBase64={staticImg} name={merchantName} vpa={vpa}/>
                <Button icon={<DownloadIcon/>} onClick={() => download(staticImg, 'idbi-static-qr')}>Download QR</Button>
              </>
            ) : (
              <div style={{ padding:48, textAlign:'center', color:'var(--text-muted)' }}>
                <div style={{ fontSize:40, marginBottom:14 }}>📲</div>
                <p style={{ marginBottom:16 }}>QR not available. Ensure your VPA is configured.</p>
                <Button variant="ghost" size="sm" onClick={loadStaticQR}>Retry</Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ── DYNAMIC QR ── */}
      {qrType === 'Dynamic' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:24 }}>
          {/* Input panel */}
          <Card style={{ padding:28 }}>
            <p style={{ fontSize:13.5, color:'var(--text-secondary)', marginBottom:20, lineHeight:1.6 }}>
              Enter an amount to instantly generate your dynamic QR code
            </p>
            <Input label="Amount to be collected" type="number" value={amount}
              onChange={e => setAmount(e.target.value)} placeholder="Enter the amount to be collected"
              rightEl={<span style={{ fontSize:13, fontWeight:700, color:'var(--teal)' }}>₹</span>}/>
            <Button fullWidth onClick={handleGenerate} loading={loadingDyn} size="lg" style={{ marginTop:18 }}>
              Generate QR
            </Button>
          </Card>

          {/* QR display */}
          {dynamicImg && (
            <Card style={{ padding:28, display:'flex', flexDirection:'column', alignItems:'center', gap:16 }}>
              <div style={{ textAlign:'center' }}>
                <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:4 }}>Amount to be Collected</p>
                <p style={{ fontSize:28, fontWeight:800, color:'var(--primary)', margin:0, fontFamily:'var(--font-mono)' }}>
                  ₹ {Number(amount).toLocaleString('en-IN')}
                </p>
              </div>
              <QRCard imgBase64={dynamicImg} name={merchantName} vpa={vpa}/>
              {timer > 0 && (
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{ width:8, height:8, borderRadius:'50%', background: timer<30?'var(--error)':'var(--success)', animation:'pulse 1s ease infinite' }}/>
                  <span style={{ fontSize:13.5, fontWeight:700, color: timer<30?'var(--error)':'var(--teal)' }}>
                    Valid till {fmtTimer(timer)}
                  </span>
                </div>
              )}
              <div style={{ display:'flex', gap:10 }}>
                <Button icon={<DownloadIcon/>} onClick={() => download(dynamicImg,'idbi-dynamic-qr')}>
                  Download QR
                </Button>
                <Button variant="subtle" onClick={() => setPaySuccess(true)}>
                  Simulate Payment ✓
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Payment success modal */}
      <Modal open={paySuccess} onClose={handlePaySuccess} width={380}>
        <SuccessScreen
          title="Payment Successful!"
          message="Your transaction has been completed successfully."
          action={<Button fullWidth onClick={handlePaySuccess}>Close</Button>}
        />
      </Modal>
    </div>
  );
}

function QRCard({ imgBase64, name, vpa }) {
  return (
    <div style={{ border:'3px solid var(--teal)', borderRadius:16, padding:'20px 22px',
      textAlign:'center', background:'white', width:'100%', maxWidth:290 }}>
      {/* IDBI header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, marginBottom:10 }}>
        <svg viewBox="0 0 80 80" width="26" height="26">
          <circle cx="40" cy="40" r="40" fill="#e85c1e"/>
          <circle cx="40" cy="25" r="9"  fill="white"/>
          <path d="M22 58 Q40 34 58 58" stroke="white" strokeWidth="6" fill="none" strokeLinecap="round"/>
        </svg>
        <div style={{ textAlign:'left' }}>
          <div style={{ fontSize:13, fontWeight:800, color:'#e85c1e', lineHeight:1 }}>IDBI</div>
          <div style={{ fontSize:9.5, fontWeight:600, color:'#e85c1e', letterSpacing:'0.05em' }}>BANK</div>
        </div>
      </div>

      <p style={{ fontSize:13.5, fontWeight:700, color:'var(--text-primary)', margin:'0 0 2px' }}>{name}</p>
      <p style={{ fontSize:11.5, color:'var(--text-muted)', margin:'0 0 14px' }}>Scan & Pay</p>

      {/* QR image */}
      <div style={{ width:180, height:180, margin:'0 auto 12px', borderRadius:8, overflow:'hidden', border:'1px solid var(--border)' }}>
        <img src={`data:image/png;base64,${imgBase64}`} alt="UPI QR Code"
          style={{ width:'100%', height:'100%', objectFit:'contain' }}/>
      </div>

      <p style={{ fontSize:10.5, color:'var(--text-muted)', margin:'0 0 12px',
        fontFamily:'var(--font-mono)', wordBreak:'break-all', lineHeight:1.4 }}>
        UPI Id : {vpa}
      </p>

      {/* Brand row */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10,
        padding:'8px 0 2px', borderTop:'1px solid var(--border)', flexWrap:'wrap' }}>
        <div style={{ display:'flex', alignItems:'center', gap:3 }}>
          <span style={{ fontSize:10, fontWeight:900, color:'#1a5276' }}>BHIM</span>
          <span style={{ fontSize:11, fontWeight:900, color:'#e85c1e' }}>|</span>
          <span style={{ fontSize:11, fontWeight:900, color:'#e85c1e' }}>UPI</span>
        </div>
        <span style={{ fontSize:9, color:'var(--text-muted)', letterSpacing:'0.03em' }}>POWERED BY UPI</span>
      </div>
    </div>
  );
}
