import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../store/AuthContext.jsx';
import { IDBIWordmark, Modal, Button,
  LayoutIcon, FileTextIcon, QrCodeIcon, GlobeIcon, HelpCircleIcon, LogOutIcon, UserIcon, MenuIcon } from '../components/UI.jsx';

const NAV = [
  { path:'/dashboard',    label:'Dashboard',            icon:<LayoutIcon/> },
  { path:'/transactions', label:'Transaction Reports',  icon:<FileTextIcon/> },
  { path:'/qr',           label:'QR Details',           icon:<QrCodeIcon/> },
  { path:'/language',     label:'Language Update',      icon:<GlobeIcon/> },
  { path:'/support',      label:'Help & Support',       icon:<HelpCircleIcon/> },
];

export default function Layout() {
  const { user, merchant, selectedVpa, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen,  setProfileOpen]  = useState(false);
  const [showProfile,  setShowProfile]  = useState(false);
  const [collapsed,    setCollapsed]    = useState(false);
  const dropRef = useRef(null);

  const displayName = merchant?.merchant_name || user?.adminName || user?.user_name || user?.name || 'Merchant';
  const initials    = displayName.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const vpa         = selectedVpa || merchant?.vpa_id || '—';

  useEffect(() => {
    const close = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setProfileOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const handleLogout = () => { logout(); navigate('/login', { replace:true }); };

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>

      {/* ── Sidebar ── */}
      <aside style={{ width: collapsed?64:'var(--sidebar-width)', flexShrink:0, background:'white',
        borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column',
        transition:'width 0.22s ease', overflow:'hidden', zIndex:20 }}>

        {/* Logo */}
        <div style={{ padding:'16px 14px 14px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', minHeight:58 }}>
          {collapsed ? (
            <div style={{ width:36, height:36, margin:'0 auto' }}>
              <svg viewBox="0 0 80 80" width="36" height="36">
                <circle cx="40" cy="40" r="40" fill="#e85c1e"/>
                <circle cx="40" cy="25" r="9"  fill="white"/>
                <path d="M22 58 Q40 34 58 58" stroke="white" strokeWidth="6" fill="none" strokeLinecap="round"/>
              </svg>
            </div>
          ) : <IDBIWordmark height={26}/>}
        </div>

        {/* Nav Links */}
        <nav style={{ flex:1, padding:'10px 8px', overflowY:'auto', overflowX:'hidden' }}>
          {NAV.map(item => (
            <NavLink key={item.path} to={item.path}
              style={({ isActive }) => ({
                display:'flex', alignItems:'center', gap:11, padding: collapsed?'10px':'10px 11px',
                justifyContent: collapsed?'center':'flex-start',
                borderRadius:9, marginBottom:2, textDecoration:'none', transition:'all var(--transition)',
                background: isActive?'var(--teal-xlight)':'transparent',
                color:  isActive?'var(--teal-dark)':'var(--text-secondary)',
                fontWeight: isActive?700:400, fontSize:13.5, whiteSpace:'nowrap',
              })}>
              <span style={{ flexShrink:0, display:'flex', alignItems:'center', color:'inherit' }}>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Collapse toggle */}
        <div style={{ padding:'10px 8px', borderTop:'1px solid var(--border)' }}>
          <button onClick={() => setCollapsed(c=>!c)}
            style={{ width:'100%', display:'flex', alignItems:'center', justifyContent: collapsed?'center':'flex-start',
              gap:10, padding: collapsed?'9px':'9px 11px', background:'none', border:'none', cursor:'pointer',
              borderRadius:8, color:'var(--text-muted)', fontSize:13, fontFamily:'var(--font)', transition:'background var(--transition)' }}
            onMouseEnter={e=>e.currentTarget.style.background='var(--bg)'}
            onMouseLeave={e=>e.currentTarget.style.background='none'}>
            <MenuIcon/>
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>

        {/* Header */}
        <header style={{ height:'var(--header-height)', flexShrink:0, background:'white', borderBottom:'1px solid var(--border)',
          display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px', zIndex:10 }}>

          <div style={{ display:'flex', alignItems:'center', gap:8, minWidth:0 }}>
            <span style={{ fontSize:13, color:'var(--text-muted)', whiteSpace:'nowrap' }}>VPA ID :</span>
            <span style={{ fontSize:13, fontWeight:600, color:'var(--teal-dark)', fontFamily:'var(--font-mono)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:280 }}>{vpa}</span>
          </div>

          {/* Profile dropdown */}
          <div style={{ position:'relative' }} ref={dropRef}>
            <button onClick={() => setProfileOpen(o=>!o)}
              style={{ display:'flex', alignItems:'center', gap:9, background: profileOpen?'var(--bg)':'none',
                border:'none', cursor:'pointer', padding:'6px 12px', borderRadius:9, transition:'background var(--transition)' }}
              onMouseEnter={e=>e.currentTarget.style.background='var(--bg)'}
              onMouseLeave={e=>{ if (!profileOpen) e.currentTarget.style.background='none'; }}>
              <div style={{ width:32, height:32, borderRadius:'50%', background:'var(--teal)', color:'white',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:12.5, fontWeight:700 }}>
                {initials}
              </div>
              <span style={{ fontSize:13.5, fontWeight:600, color:'var(--text-primary)' }}>{displayName}</span>
              <span style={{ fontSize:10, color:'var(--text-muted)' }}>▾</span>
            </button>

            {profileOpen && (
              <div className="animate-scale" style={{ position:'absolute', right:0, top:'calc(100% + 6px)',
                background:'white', border:'1px solid var(--border)', borderRadius:10,
                boxShadow:'var(--shadow)', minWidth:175, zIndex:100, overflow:'hidden' }}>
                <DropItem icon={<UserIcon/>} label="View Profile" onClick={() => { setShowProfile(true); setProfileOpen(false); }}/>
                <div style={{ height:1, background:'var(--border)' }}/>
                <DropItem icon={<LogOutIcon/>} label="Logout" onClick={handleLogout} danger/>
              </div>
            )}
          </div>
        </header>

        {/* Page */}
        <main style={{ flex:1, overflowY:'auto', padding:24 }}>
          <Outlet/>
        </main>
      </div>

      {/* Profile Modal */}
      <Modal open={showProfile} onClose={() => setShowProfile(false)} title="View Profile Details" width={540}
        footer={<Button onClick={() => setShowProfile(false)}>Close</Button>}>
        <ProfileContent merchant={merchant} user={user}/>
      </Modal>
    </div>
  );
}

const DropItem = ({ icon, label, onClick, danger }) => (
  <button onClick={onClick} style={{ width:'100%', display:'flex', alignItems:'center', gap:10,
    padding:'11px 16px', background:'none', border:'none', cursor:'pointer', fontSize:13.5,
    color: danger?'var(--error)':'var(--text-primary)', fontFamily:'var(--font)', transition:'background var(--transition)' }}
    onMouseEnter={e => e.currentTarget.style.background= danger?'#fee2e2':'var(--bg)'}
    onMouseLeave={e => e.currentTarget.style.background='none'}>
    {icon} {label}
  </button>
);

const SectionTitle = ({ children }) => (
  <div style={{ fontSize:11, fontWeight:700, color:'var(--text-muted)', textTransform:'uppercase',
    letterSpacing:'0.07em', padding:'7px 10px', background:'var(--surface2)', borderRadius:6,
    margin:'18px 0 10px' }}>{children}</div>
);
const Row = ({ label, value }) => (
  <div style={{ display:'grid', gridTemplateColumns:'170px 1fr', gap:10, padding:'9px 0',
    borderBottom:'1px solid var(--border-light)', alignItems:'start' }}>
    <span style={{ fontSize:12.5, color:'var(--text-muted)', fontWeight:500 }}>{label}</span>
    <span style={{ fontSize:13, color:'var(--text-primary)', fontWeight:500, wordBreak:'break-all',
      fontFamily: /^\d+$/.test(String(value||'')) ? 'var(--font-mono)':'var(--font)' }}>{value || '—'}</span>
  </div>
);

function ProfileContent({ merchant, user }) {
  const acc = merchant?.merchant_account_no;
  return (
    <div>
      <SectionTitle>Basic Information</SectionTitle>
      <Row label="Name"      value={merchant?.merchant_name || user?.name}/>
      <Row label="Phone"     value={merchant?.merchant_mobile}/>
      <Row label="Email"     value={merchant?.merchant_email}/>
      <Row label="UPI ID"    value={merchant?.vpa_id}/>
      <Row label="IFSC Code" value={merchant?.ifsc}/>
      <Row label="Merchant ID" value={merchant?.merchant_id}/>

      <SectionTitle>Device Information</SectionTitle>
      <Row label="Device Serial Number"   value={merchant?.serial_number}/>
      <Row label="Linked Account Number"  value={acc ? `XXXXXX${acc.slice(-4)}` : null}/>
      <Row label="MCC"                    value={merchant?.mcc}/>
      <Row label="Device Status"          value={merchant?.device_status || 'Active'}/>
      <Row label="Network Type"           value={merchant?.network_type}/>
      <Row label="City / State"           value={[merchant?.city, merchant?.state].filter(Boolean).join(', ')}/>
    </div>
  );
}
