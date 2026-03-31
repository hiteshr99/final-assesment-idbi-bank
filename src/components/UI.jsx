import React, { useState, useRef, useEffect } from 'react';

/* ─── IDBI Logo ─────────────────────────────────────────────────────────────── */
export const IDBILogo = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
    <circle cx="40" cy="40" r="40" fill="#fff"/>
    <circle cx="40" cy="40" r="36" fill="#e85c1e"/>
    <circle cx="40" cy="25" r="9"  fill="#fff"/>
    <path d="M22 58 Q40 34 58 58" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round"/>
  </svg>
);

export const IDBIWordmark = ({ height = 30 }) => (
  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
    <IDBILogo size={height + 6} />
    <div style={{ display:'flex', flexDirection:'column', lineHeight:1.1 }}>
      <span style={{ fontFamily:'var(--font)', fontWeight:800, fontSize:height*0.66, color:'#e85c1e', letterSpacing:'0.05em' }}>IDBI</span>
      <span style={{ fontFamily:'var(--font)', fontWeight:500, fontSize:height*0.38, color:'var(--text-secondary)', letterSpacing:'0.04em' }}>BANK</span>
    </div>
  </div>
);

/* ─── Button ─────────────────────────────────────────────────────────────────── */
const VARIANT_STYLES = {
  primary:   { background:'var(--teal)',    color:'#fff',                  border:'none' },
  danger:    { background:'var(--error)',   color:'#fff',                  border:'none' },
  ghost:     { background:'transparent',   color:'var(--teal)',            border:'1.5px solid var(--teal)' },
  subtle:    { background:'var(--teal-xlight)', color:'var(--teal-dark)', border:'1px solid transparent' },
  secondary: { background:'var(--border)', color:'var(--text-secondary)', border:'none' },
  link:      { background:'transparent',   color:'var(--teal)',            border:'none', padding:0, height:'auto' },
};
const SIZE_STYLES = {
  sm: { fontSize:12,    padding:'6px 14px',  height:32, gap:5 },
  md: { fontSize:13.5,  padding:'9px 20px',  height:40, gap:7 },
  lg: { fontSize:14.5,  padding:'11px 28px', height:46, gap:8 },
};

export const Button = ({ children, onClick, type='button', variant='primary', size='md', loading=false, disabled=false, fullWidth=false, icon, style={} }) => {
  const v = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const s = SIZE_STYLES[size]       || SIZE_STYLES.md;
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading}
      style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', gap:s.gap, fontFamily:'var(--font)', fontWeight:600, cursor: disabled||loading ? 'not-allowed':'pointer', borderRadius:8, width: fullWidth?'100%':undefined, opacity: disabled||loading ? 0.6:1, transition:'all var(--transition)', outline:'none', ...v, ...s, height: variant==='link'?'auto':s.height, ...style }}
      onMouseEnter={e => { if (!disabled && !loading) e.currentTarget.style.filter='brightness(0.9)'; }}
      onMouseLeave={e => { e.currentTarget.style.filter=''; }}>
      {loading ? <Spinner size={14} color={variant==='ghost'||variant==='link'||variant==='subtle' ? 'var(--teal)':'#fff'}/> : icon}
      {children}
    </button>
  );
};

/* ─── Input ──────────────────────────────────────────────────────────────────── */
export const Input = ({ label, type='text', value, onChange, placeholder, error, hint, icon, rightEl, disabled=false, required=false, style={} }) => {
  const [show, setShow] = useState(false);
  const isPw = type === 'password';
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:5, ...style }}>
      {label && <label style={{ fontSize:12.5, fontWeight:600, color:'var(--text-secondary)', letterSpacing:'0.02em' }}>{label}{required && <span style={{ color:'var(--error)', marginLeft:3 }}>*</span>}</label>}
      <div style={{ position:'relative', display:'flex', alignItems:'center' }}>
        {icon && <span style={{ position:'absolute', left:11, color:'var(--text-muted)', display:'flex', pointerEvents:'none' }}>{icon}</span>}
        <input
          type={isPw ? (show?'text':'password') : type}
          value={value} onChange={onChange} placeholder={placeholder} disabled={disabled} required={required}
          style={{ width:'100%', height:40, border:`1.5px solid ${error?'var(--error)':'var(--border)'}`, borderRadius:8, padding:`0 ${rightEl||isPw?40:12}px 0 ${icon?36:12}px`, fontSize:13.5, color:'var(--text-primary)', background: disabled?'var(--bg)':'var(--surface)', outline:'none', fontFamily:'var(--font)', transition:'border-color var(--transition)' }}
          onFocus={e => { if (!error) e.target.style.borderColor='var(--teal)'; }}
          onBlur={e  => { if (!error) e.target.style.borderColor='var(--border)'; }} />
        {(isPw || rightEl) && (
          <span style={{ position:'absolute', right:10, display:'flex', alignItems:'center', cursor: isPw?'pointer':'default', color:'var(--text-muted)' }} onClick={isPw ? ()=>setShow(s=>!s):undefined}>
            {isPw ? (show ? <EyeOffIcon/> : <EyeIcon/>) : rightEl}
          </span>
        )}
      </div>
      {error && <p style={{ fontSize:11.5, color:'var(--error)', margin:0 }}>{error}</p>}
      {hint && !error && <p style={{ fontSize:11.5, color:'var(--text-muted)', margin:0 }}>{hint}</p>}
    </div>
  );
};

/* ─── Textarea ───────────────────────────────────────────────────────────────── */
export const Textarea = ({ label, value, onChange, placeholder, required, rows=4, style={} }) => (
  <div style={{ display:'flex', flexDirection:'column', gap:5, ...style }}>
    {label && <label style={{ fontSize:12.5, fontWeight:600, color:'var(--text-secondary)', letterSpacing:'0.02em' }}>{label}{required && <span style={{ color:'var(--error)', marginLeft:3 }}>*</span>}</label>}
    <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
      style={{ width:'100%', border:'1.5px solid var(--border)', borderRadius:8, padding:'10px 12px', fontSize:13.5, fontFamily:'var(--font)', color:'var(--text-primary)', resize:'vertical', outline:'none', minHeight: rows*24 }}
      onFocus={e => e.target.style.borderColor='var(--teal)'}
      onBlur={e  => e.target.style.borderColor='var(--border)'} />
  </div>
);

/* ─── Select ─────────────────────────────────────────────────────────────────── */
export const Select = ({ label, value, onChange, options=[], placeholder, disabled, required, style={} }) => (
  <div style={{ display:'flex', flexDirection:'column', gap:5, ...style }}>
    {label && <label style={{ fontSize:12.5, fontWeight:600, color:'var(--text-secondary)', letterSpacing:'0.02em' }}>{label}{required && <span style={{ color:'var(--error)', marginLeft:3 }}>*</span>}</label>}
    <div style={{ position:'relative' }}>
      <select value={value} onChange={onChange} disabled={disabled}
        style={{ width:'100%', height:40, border:'1.5px solid var(--border)', borderRadius:8, padding:'0 36px 0 12px', fontSize:13.5, color: value?'var(--text-primary)':'var(--text-muted)', background:'var(--surface)', outline:'none', fontFamily:'var(--font)', appearance:'none', cursor:'pointer' }}
        onFocus={e => e.target.style.borderColor='var(--teal)'}
        onBlur={e  => e.target.style.borderColor='var(--border)'}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(o => <option key={o.value??o} value={o.value??o}>{o.label??o}</option>)}
      </select>
      <span style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', color:'var(--text-muted)' }}><ChevronDownIcon/></span>
    </div>
  </div>
);

/* ─── Spinner ────────────────────────────────────────────────────────────────── */
export const Spinner = ({ size=20, color='var(--teal)' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ animation:'spin 0.75s linear infinite', display:'block', flexShrink:0 }}>
    <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="3" strokeDasharray="42 20" strokeLinecap="round"/>
  </svg>
);

/* ─── Badge ──────────────────────────────────────────────────────────────────── */
const BADGE_MAP = {
  success: { bg:'#dcfce7', color:'#16a34a' },
  warning: { bg:'#fef9c3', color:'#ca8a04' },
  error:   { bg:'#fee2e2', color:'#dc2626' },
  info:    { bg:'#dbeafe', color:'#2563eb' },
  default: { bg:'var(--border-light)', color:'var(--text-secondary)' },
};
export const Badge = ({ children, variant='default' }) => {
  const s = BADGE_MAP[variant] || BADGE_MAP.default;
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 10px', borderRadius:999, fontSize:11.5, fontWeight:600, background:s.bg, color:s.color }}>
      <span style={{ width:5, height:5, borderRadius:'50%', background:s.color, display:'inline-block' }}/>
      {children}
    </span>
  );
};

/* ─── Card ───────────────────────────────────────────────────────────────────── */
export const Card = ({ children, style={} }) => (
  <div style={{ background:'var(--surface)', borderRadius:'var(--radius)', boxShadow:'var(--shadow-sm)', border:'1px solid var(--border-light)', ...style }}>{children}</div>
);

/* ─── Alert ──────────────────────────────────────────────────────────────────── */
const ALERT_MAP = { error:{ bg:'#fee2e2', color:'#dc2626', border:'#fca5a5' }, success:{ bg:'#dcfce7', color:'#16a34a', border:'#86efac' }, warning:{ bg:'#fef9c3', color:'#ca8a04', border:'#fde047' }, info:{ bg:'#dbeafe', color:'#2563eb', border:'#93c5fd' } };
export const Alert = ({ type='info', children, style={} }) => {
  const s = ALERT_MAP[type] || ALERT_MAP.info;
  return <div style={{ padding:'10px 14px', borderRadius:8, background:s.bg, color:s.color, border:`1px solid ${s.border}`, fontSize:13, fontWeight:500, ...style }}>{children}</div>;
};

/* ─── Modal ──────────────────────────────────────────────────────────────────── */
export const Modal = ({ open, onClose, title, children, width=480, footer }) => {
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose?.(); };
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div style={{ position:'fixed', inset:0, zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:16, background:'rgba(10,18,40,0.48)', backdropFilter:'blur(5px)' }}
      onClick={e => { if (e.target===e.currentTarget) onClose?.(); }}>
      <div className="animate-scale" style={{ background:'var(--surface)', borderRadius:16, boxShadow:'0 24px 64px rgba(0,0,0,0.2)', width:'100%', maxWidth:width, maxHeight:'92vh', display:'flex', flexDirection:'column', overflow:'hidden' }}>
        {title && (
          <div style={{ padding:'20px 24px 18px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
            <h3 style={{ fontSize:16, fontWeight:700, color:'var(--text-primary)', margin:0 }}>{title}</h3>
            {onClose && <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', padding:6, display:'flex', borderRadius:6, transition:'background var(--transition)' }} onMouseEnter={e=>e.currentTarget.style.background='var(--bg)'} onMouseLeave={e=>e.currentTarget.style.background='none'}><XIcon/></button>}
          </div>
        )}
        <div style={{ padding:24, overflowY:'auto', flex:1 }}>{children}</div>
        {footer && <div style={{ padding:'16px 24px', borderTop:'1px solid var(--border)', display:'flex', gap:10, justifyContent:'flex-end', flexShrink:0 }}>{footer}</div>}
      </div>
    </div>
  );
};

/* ─── Table ──────────────────────────────────────────────────────────────────── */
export const Table = ({ columns, data, loading, emptyText='No data found' }) => (
  <div style={{ overflowX:'auto' }}>
    <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
      <thead>
        <tr style={{ background:'var(--surface2)', borderBottom:'1.5px solid var(--border)' }}>
          {columns.map(col => (
            <th key={col.key} style={{ padding:'10px 16px', textAlign:'left', fontWeight:700, color:'var(--text-secondary)', whiteSpace:'nowrap', fontSize:11.5, letterSpacing:'0.05em', textTransform:'uppercase' }}>{col.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {loading ? (
          <tr><td colSpan={columns.length} style={{ padding:48, textAlign:'center' }}><div style={{ display:'flex', justifyContent:'center' }}><Spinner size={28}/></div></td></tr>
        ) : data.length===0 ? (
          <tr><td colSpan={columns.length} style={{ padding:48, textAlign:'center', color:'var(--text-muted)', fontSize:13.5 }}>{emptyText}</td></tr>
        ) : data.map((row, i) => (
          <tr key={i} style={{ borderBottom:'1px solid var(--border-light)', background: i%2===0 ? 'var(--surface)':'var(--surface2)', transition:'background var(--transition)' }}
            onMouseEnter={e => e.currentTarget.style.background='var(--teal-xlight)'}
            onMouseLeave={e => e.currentTarget.style.background= i%2===0 ? 'var(--surface)':'var(--surface2)'}>
            {columns.map(col => (
              <td key={col.key} style={{ padding:'12px 16px', color:'var(--text-primary)', verticalAlign:'middle' }}>
                {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* ─── OTP Input ──────────────────────────────────────────────────────────────── */
export const OTPInput = ({ length=6, value, onChange }) => {
  const arr  = Array.from({ length }, (_, i) => value[i] || '');
  const refs = Array.from({ length }, () => useRef(null));
  const handle = (e, i) => {
    if (e.key === 'Backspace') {
      if (!arr[i] && i > 0) refs[i-1].current?.focus();
    }
  };
  const change = (e, i) => {
    const v = e.target.value.replace(/\D/,'').slice(-1);
    const next = arr.map((c,idx) => idx===i ? v : c).join('');
    onChange(next);
    if (v && i < length-1) refs[i+1].current?.focus();
  };
  const paste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g,'').slice(0, length);
    if (text) { onChange(text.padEnd(length,'').slice(0,length)); refs[Math.min(text.length, length-1)].current?.focus(); }
    e.preventDefault();
  };
  return (
    <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
      {arr.map((digit, i) => (
        <input key={i} ref={refs[i]} value={digit} maxLength={1} type="text" inputMode="numeric"
          onChange={e => change(e, i)} onKeyDown={e => handle(e, i)} onPaste={paste}
          style={{ width:46, height:54, textAlign:'center', fontSize:22, fontWeight:700, fontFamily:'var(--font-mono)', border:`2px solid ${digit?'var(--teal)':'var(--border)'}`, borderRadius:10, background: digit?'var(--teal-xlight)':'var(--surface)', color:'var(--text-primary)', outline:'none', transition:'all var(--transition)' }} />
      ))}
    </div>
  );
};

/* ─── SuccessScreen ──────────────────────────────────────────────────────────── */
export const SuccessScreen = ({ title, message, action }) => (
  <div className="animate-fade" style={{ textAlign:'center', padding:'8px 0 4px' }}>
    <div style={{ width:76, height:76, borderRadius:'50%', background:'#dcfce7', border:'3px solid #86efac', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px' }}>
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
        <path d="M5 12l5 5L19 7" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
    <h3 style={{ fontSize:19, fontWeight:700, color:'var(--text-primary)', marginBottom:8 }}>{title}</h3>
    <p style={{ fontSize:13.5, color:'var(--text-secondary)', lineHeight:1.6, maxWidth:320, margin:'0 auto 26px' }}>{message}</p>
    {action}
  </div>
);

/* ─── PageHeader ─────────────────────────────────────────────────────────────── */
export const PageHeader = ({ title, children }) => (
  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
    <h1 style={{ fontSize:22, fontWeight:800, color:'var(--text-primary)', margin:0 }}>{title}</h1>
    {children && <div style={{ display:'flex', alignItems:'center', gap:10 }}>{children}</div>}
  </div>
);

/* ─── Icons ──────────────────────────────────────────────────────────────────── */
const I = (d, extra={}) => () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...extra}><path d={d}/></svg>
);
export const EyeIcon        = I("M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8M12 9a3 3 0 100 6 3 3 0 000-6");
export const EyeOffIcon     = I("M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22");
export const ChevronDownIcon= I("M6 9l6 6 6-6");
export const XIcon          = I("M18 6L6 18M6 6l12 12");
export const SearchIcon     = I("M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0");
export const DownloadIcon   = I("M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3");
export const LogOutIcon     = I("M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9");
export const UserIcon       = I("M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8");
export const QrCodeIcon     = I("M3 9V5a2 2 0 012-2h4M9 3H5a2 2 0 00-2 2v4M21 9V5a2 2 0 00-2-2h-4M15 3h4a2 2 0 012 2v4M3 15v4a2 2 0 002 2h4M9 21H5a2 2 0 01-2-2v-4M21 15v4a2 2 0 01-2 2h-4M15 21h4a2 2 0 002-2v-4");
export const LayoutIcon     = I("M3 3h7v7H3V3zM3 14h7v7H3v-7zM14 3h7v7h-7V3zM14 14h7v7h-7v-7");
export const FileTextIcon   = I("M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8");
export const GlobeIcon      = I("M12 2a10 10 0 100 20A10 10 0 0012 2zM2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20");
export const HelpCircleIcon = I("M12 22a10 10 0 100-20 10 10 0 000 20zM9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01");
export const MenuIcon       = I("M3 12h18M3 6h18M3 18h18");
export const SendIcon       = I("M22 2L11 13M22 2l-7 20-4-9-9-4 20-7");
export const ClipboardIcon  = I("M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2");
export const RefreshIcon    = I("M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15");
export const MessageIcon    = I("M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z");
export const CheckIcon      = I("M5 12l5 5L19 7");
export const TicketIcon     = I("M2 9a2 2 0 012-2h16a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H4a2 2 0 01-2-2v-2a2 2 0 000-4V9z");
export const FilterIcon     = I("M22 3H2l8 9.46V19l4 2v-8.54L22 3");
