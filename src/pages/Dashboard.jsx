import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext.jsx';
import { merchantApi } from '../services/api.js';
import { Card, Button, Modal, Spinner, PageHeader } from '../components/UI.jsx';
import { FileTextIcon, QrCodeIcon, GlobeIcon, HelpCircleIcon } from '../components/UI.jsx';

const QUICK_ACTIONS = [
  { label:'Smartpay QR',        desc:'Instantly generate your dynamic QR',   icon:<QrCodeIcon/>,     path:'/qr',          color:'#00897b' },
  { label:'Transaction Report', desc:'View all your transaction reports',      icon:<FileTextIcon/>,   path:'/transactions', color:'#2563eb' },
  { label:'Change Language',    desc:'Get alerts in a language of choice',    icon:<GlobeIcon/>,      path:'/language',    color:'#7c3aed' },
  { label:'Help & Support',     desc:'Resolve any issue related to soundbox', icon:<HelpCircleIcon/>, path:'/support',     color:'#dc2626' },
];

const fmt = d => `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;

export default function Dashboard() {
  const { user, merchant, selectedVpa, selectVpa, fetchMerchant } = useAuth();
  const navigate = useNavigate();
  const [vpaModal,    setVpaModal]    = useState(false);
  const [tempVpa,     setTempVpa]     = useState('');
  const [stats,       setStats]       = useState({ totalTx:'—', totalAmount:'—' });
  const [statsLoad,   setStatsLoad]   = useState(false);
  const [dateFilter,  setDateFilter]  = useState('Today');
  const [filterOpen,  setFilterOpen]  = useState(false);
  const filterRef = useRef(null);

  const currentVpa = selectedVpa || merchant?.vpa_id || '';
  const displayName = merchant?.merchant_name || user?.adminName || user?.user_name || 'Merchant';

  /* VPA list */
  const vpaOptions = [...new Set([
    currentVpa,
    merchant?.vpa_id,
    user?.user_name ? `${user.user_name}@idbi` : null,
  ].filter(Boolean))];

  useEffect(() => {
    if (!currentVpa) { setVpaModal(true); setTempVpa(vpaOptions[0] || ''); }
  }, []);

  useEffect(() => {
    const close = e => { if (filterRef.current && !filterRef.current.contains(e.target)) setFilterOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  useEffect(() => { if (currentVpa) fetchStats(dateFilter); }, [dateFilter, currentVpa]);

  const fetchStats = async filter => {
    setStatsLoad(true);
    try {
      const today = new Date();
      let startDate = fmt(today), endDate = fmt(today);
      if (filter === 'Yesterday') { const y=new Date(today); y.setDate(y.getDate()-1); startDate=endDate=fmt(y); }
      const res = await merchantApi.submitReport({ startDate, endDate, vpa_id:currentVpa, mode:'both' });
      const d = res.data;
      if (d?.row_count !== undefined) {
        const amt = d.total_amount ? `₹${Number(d.total_amount).toLocaleString('en-IN',{minimumFractionDigits:0})}` : '—';
        setStats({ totalTx: String(d.row_count ?? '—'), totalAmount: amt });
      }
    } catch { /* silent */ }
    setStatsLoad(false);
  };

  const handleProceed = async () => {
    selectVpa(tempVpa);
    await fetchMerchant(tempVpa);
    setVpaModal(false);
  };

  return (
    <div className="animate-fade">
      <PageHeader title="Dashboard">
        {/* Date filter */}
        <div style={{ position:'relative' }} ref={filterRef}>
          <Button variant="ghost" size="sm" onClick={() => setFilterOpen(o=>!o)}>
            {dateFilter} <span style={{ fontSize:10, marginLeft:2 }}>▾</span>
          </Button>
          {filterOpen && (
            <div className="animate-scale" style={{ position:'absolute', right:0, top:'calc(100% + 6px)',
              background:'white', border:'1px solid var(--border)', borderRadius:10,
              boxShadow:'var(--shadow)', zIndex:50, overflow:'hidden', minWidth:130 }}>
              {['Today','Yesterday'].map(f => (
                <button key={f} onClick={() => { setDateFilter(f); setFilterOpen(false); }}
                  style={{ width:'100%', display:'flex', alignItems:'center', gap:9, padding:'10px 16px',
                    background: f===dateFilter?'var(--teal-xlight)':'none', border:'none',
                    cursor:'pointer', fontSize:13.5, color: f===dateFilter?'var(--teal-dark)':'var(--text-primary)',
                    fontFamily:'var(--font)', fontWeight: f===dateFilter?700:400 }}>
                  {f===dateFilter && <span style={{ width:6, height:6, borderRadius:'50%', background:'var(--teal)', display:'inline-block' }}/>}
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>
      </PageHeader>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:16, marginBottom:28 }}>
        <StatCard label="Total No Of Transaction" value={statsLoad ? <Spinner size={18}/> : stats.totalTx} icon="📊" accent="var(--teal)"/>
        <StatCard label="Total Amount"            value={statsLoad ? <Spinner size={18}/> : stats.totalAmount} icon="₹" accent="var(--primary)"/>
      </div>

      {/* Welcome banner */}
      <Card style={{ marginBottom:26, background:'linear-gradient(130deg, var(--teal) 0%, var(--teal-dark) 100%)',
        border:'none', padding:'28px 30px', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', right:-30, top:-30, width:170, height:170, borderRadius:'50%', background:'rgba(255,255,255,0.07)' }}/>
        <div style={{ position:'absolute', right:70, bottom:-40, width:110, height:110, borderRadius:'50%', background:'rgba(255,255,255,0.05)' }}/>
        <div style={{ position:'relative' }}>
          <p style={{ color:'rgba(255,255,255,0.7)', fontSize:13, margin:'0 0 4px' }}>Welcome back,</p>
          <h2 style={{ color:'white', fontSize:22, fontWeight:800, margin:'0 0 8px' }}>Hi {displayName}!</h2>
          <p style={{ color:'rgba(255,255,255,0.6)', fontSize:12.5, margin:0, fontFamily:'var(--font-mono)' }}>
            {currentVpa || 'Select a VPA to get started'} ›
          </p>
        </div>
      </Card>

      {/* Quick Actions */}
      <h3 style={{ fontSize:15, fontWeight:700, margin:'0 0 14px', color:'var(--text-primary)' }}>Quick Actions</h3>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:14 }}>
        {QUICK_ACTIONS.map(a => <QuickCard key={a.label} {...a} onClick={() => navigate(a.path)}/>)}
      </div>

      {/* VPA Selector Modal */}
      <Modal open={vpaModal} title="Select VPA" width={430}
        footer={
          <>
            <Button variant="secondary" onClick={() => setVpaModal(false)}>Cancel</Button>
            <Button onClick={handleProceed} disabled={!tempVpa}>Proceed</Button>
          </>
        }>
        <p style={{ fontSize:13.5, color:'var(--text-secondary)', marginBottom:18 }}>Select a VPA to Proceed</p>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {vpaOptions.map(vpa => (
            <label key={vpa} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px',
              border:`2px solid ${tempVpa===vpa?'var(--teal)':'var(--border)'}`,
              borderRadius:10, cursor:'pointer',
              background: tempVpa===vpa?'var(--teal-xlight)':'var(--surface)', transition:'all var(--transition)' }}>
              <input type="radio" name="vpa" value={vpa} checked={tempVpa===vpa} onChange={()=>setTempVpa(vpa)}
                style={{ accentColor:'var(--teal)', width:16, height:16 }}/>
              <span style={{ fontSize:13.5, fontFamily:'var(--font-mono)', color:'var(--text-primary)', fontWeight: tempVpa===vpa?600:400 }}>{vpa}</span>
            </label>
          ))}
          {vpaOptions.length === 0 && (
            <div style={{ padding:'14px 0', textAlign:'center' }}>
              <input placeholder="Enter VPA ID manually (e.g. merchant@idbi)" value={tempVpa} onChange={e=>setTempVpa(e.target.value)}
                style={{ width:'100%', height:40, border:'1.5px solid var(--border)', borderRadius:8, padding:'0 12px', fontSize:13.5, fontFamily:'var(--font-mono)', outline:'none' }}/>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

const StatCard = ({ label, value, icon, accent }) => (
  <Card style={{ padding:'20px 22px', display:'flex', alignItems:'center', gap:16 }}>
    <div style={{ width:50, height:50, borderRadius:13, background:`${accent}18`,
      display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0, color:accent }}>
      {icon}
    </div>
    <div>
      <p style={{ fontSize:11.5, color:'var(--text-muted)', fontWeight:600, margin:'0 0 5px', textTransform:'uppercase', letterSpacing:'0.04em' }}>{label}</p>
      <p style={{ fontSize:26, fontWeight:800, color:accent, margin:0, fontFamily:'var(--font-mono)', lineHeight:1 }}>{value}</p>
    </div>
  </Card>
);

const QuickCard = ({ label, desc, icon, color, onClick }) => (
  <button onClick={onClick} style={{ background:'white', border:'1px solid var(--border)', borderRadius:'var(--radius)',
    padding:'18px 16px', textAlign:'left', cursor:'pointer', fontFamily:'var(--font)',
    transition:'all var(--transition)', boxShadow:'var(--shadow-sm)' }}
    onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='var(--shadow)'; e.currentTarget.style.borderColor=color; }}
    onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='var(--shadow-sm)'; e.currentTarget.style.borderColor='var(--border)'; }}>
    <div style={{ width:44, height:44, borderRadius:11, background:`${color}18`, display:'flex', alignItems:'center',
      justifyContent:'center', marginBottom:13, color }}>
      {icon}
    </div>
    <p style={{ fontSize:14, fontWeight:700, color:'var(--text-primary)', margin:'0 0 4px' }}>{label}</p>
    <p style={{ fontSize:12, color:'var(--text-muted)', margin:0, lineHeight:1.45 }}>{desc}</p>
  </button>
);
