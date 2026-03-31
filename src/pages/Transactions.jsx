import React, { useState, useCallback } from 'react';
import { useAuth } from '../store/AuthContext.jsx';
import { merchantApi } from '../services/api.js';
import { Card, Button, Table, Badge, Select, Alert, Input, Spinner, PageHeader } from '../components/UI.jsx';
import { DownloadIcon, SearchIcon, RefreshIcon } from '../components/UI.jsx';

const MONTHLY_OPTS = [
  { value:'1',  label:"Last Month's Report" },
  { value:'3',  label:'Last 3 Month Report' },
  { value:'6',  label:'Last 6 Month Report' },
  { value:'12', label:"Last 12 Month's Report" },
];

const statusBadge = s => {
  const v = s?.toLowerCase();
  if (v==='received'||v==='success') return <Badge variant="success">{s}</Badge>;
  if (v==='pending')  return <Badge variant="warning">{s}</Badge>;
  if (v==='failed')   return <Badge variant="error">{s}</Badge>;
  return <Badge>{s}</Badge>;
};

const COLS = [
  { key:'sno', label:'S. No.', render: v => <span style={{ color:'var(--text-muted)', fontSize:12 }}>{v}</span> },
  { key:'Transaction_Id',     label:'Transaction ID',
    render: v => <span style={{ fontFamily:'var(--font-mono)', fontSize:12, color:'var(--text-primary)' }}>{v||'—'}</span> },
  { key:'Transaction_Amount', label:'Amount',
    render: v => v ? <span style={{ fontWeight:700, color:'var(--teal-dark)' }}>₹{Number(v).toLocaleString('en-IN',{minimumFractionDigits:2})}</span> : '—' },
  { key:'Date_&_Time', label:'Date & Time',
    render: v => v ? new Date(v).toLocaleString('en-IN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}) : '—' },
  { key:'status', label:'Status', render: v => statusBadge(v||'Received') },
  { key:'VPA_ID', label:'VPA',
    render: v => <span style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-muted)' }}>{v||'—'}</span> },
];

const fmtDate = d => `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
const PER_PAGE = 10;

export default function Transactions() {
  const { selectedVpa, merchant } = useAuth();
  const vpa = selectedVpa || merchant?.vpa_id || '';

  const [filter,     setFilter]    = useState('Today');
  const [monthOpt,   setMonthOpt]  = useState('1');
  const [startDate,  setStartDate] = useState('');
  const [endDate,    setEndDate]   = useState('');
  const [data,       setData]      = useState([]);
  const [loading,    setLoading]   = useState(false);
  const [polling,    setPolling]   = useState(false);
  const [error,      setError]     = useState('');
  const [search,     setSearch]    = useState('');
  const [page,       setPage]      = useState(1);
  const [signedUrl,  setSignedUrl] = useState('');
  const [submitted,  setSubmitted] = useState(false);

  const buildDates = useCallback(() => {
    const today = new Date();
    if (filter === 'Today') return { s: fmtDate(today), e: fmtDate(today) };
    if (filter === 'Monthly') {
      const start = new Date(today);
      start.setMonth(start.getMonth() - parseInt(monthOpt));
      return { s: fmtDate(start), e: fmtDate(today) };
    }
    // Custom
    const toFmt = iso => { if (!iso) return ''; const d=new Date(iso); return fmtDate(d); };
    return { s: toFmt(startDate), e: toFmt(endDate) };
  }, [filter, monthOpt, startDate, endDate]);

  const handleSubmit = async () => {
    if (!vpa) { setError('No VPA selected. Please select a VPA on the Dashboard first.'); return; }
    if (filter === 'Custom Range' && (!startDate || !endDate)) { setError('Please select both start and end dates.'); return; }
    setError(''); setLoading(true); setData([]); setSignedUrl(''); setSubmitted(true); setSearch('');
    const { s, e } = buildDates();
    const mode = filter === 'Today' ? 'both' : 'excel';
    try {
      const res = await merchantApi.submitReport({ startDate:s, endDate:e, vpa_id:vpa, mode });
      if (mode === 'both' && res.data?.data) {
        const rows = res.data.data.map((r, i) => ({ ...r, sno: i+1 }));
        setData(rows); setPage(1);
      } else if (res.data?.query_id) {
        pollStatus(res.data.query_id);
      }
    } catch (err) {
      setError(err?.response?.data?.statusDescription || err?.message || 'Failed to fetch report.');
    }
    setLoading(false);
  };

  const pollStatus = qid => {
    setPolling(true);
    let attempts = 0;
    const go = async () => {
      if (attempts++ > 20) { setPolling(false); setError('Report timed out. Please try again.'); return; }
      try {
        const res = await merchantApi.getReportStatus(qid);
        const d = res.data?.data;
        if (d?.status === 'READY' && d?.signed_url) { setSignedUrl(d.signed_url); setPolling(false); }
        else setTimeout(go, 3000);
      } catch { setTimeout(go, 4000); }
    };
    go();
  };

  const filtered = data.filter(r =>
    !search || Object.values(r).some(v => String(v).toLowerCase().includes(search.toLowerCase()))
  );
  const paginated = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  return (
    <div className="animate-fade">
      <PageHeader title="Transaction Reports"/>

      {/* Filter Card */}
      <Card style={{ padding:'20px 22px', marginBottom:20 }}>
        <p style={{ fontSize:12, fontWeight:700, color:'var(--text-muted)', marginBottom:14, textTransform:'uppercase', letterSpacing:'0.06em' }}>
          Select a Report Filter
        </p>
        <div style={{ display:'flex', gap:24, flexWrap:'wrap', alignItems:'flex-end' }}>
          {/* Radio group */}
          <div style={{ display:'flex', gap:20 }}>
            {['Today','Monthly','Custom Range'].map(f => (
              <label key={f} style={{ display:'flex', alignItems:'center', gap:7, cursor:'pointer', fontSize:13.5,
                fontWeight: filter===f?700:400, color: filter===f?'var(--teal-dark)':'var(--text-secondary)' }}>
                <input type="radio" name="filter" value={f} checked={filter===f}
                  onChange={() => { setFilter(f); setData([]); setSignedUrl(''); setSubmitted(false); setError(''); }}
                  style={{ accentColor:'var(--teal)', width:15, height:15 }}/> {f}
              </label>
            ))}
          </div>

          {filter==='Monthly' && (
            <Select value={monthOpt} onChange={e=>setMonthOpt(e.target.value)} options={MONTHLY_OPTS} style={{ minWidth:210 }}/>
          )}
          {filter==='Custom Range' && (
            <div style={{ display:'flex', gap:12, alignItems:'flex-end', flexWrap:'wrap' }}>
              <Input label="Start Date" type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} style={{ minWidth:155 }}/>
              <Input label="End Date"   type="date" value={endDate}   onChange={e=>setEndDate(e.target.value)}   style={{ minWidth:155 }}/>
            </div>
          )}

          <Button onClick={handleSubmit} loading={loading} icon={<RefreshIcon/>}>Submit</Button>
        </div>
      </Card>

      {error && <Alert type="error" style={{ marginBottom:16 }}>{error}</Alert>}

      {/* Polling banner */}
      {polling && (
        <Card style={{ padding:'18px 22px', marginBottom:18, display:'flex', alignItems:'center', gap:16, borderLeft:'3px solid var(--teal)' }}>
          <Spinner size={22}/>
          <div>
            <p style={{ fontWeight:700, margin:'0 0 3px', fontSize:14 }}>Generating your report…</p>
            <p style={{ fontSize:12.5, color:'var(--text-muted)', margin:0 }}>This may take a few moments. Please wait.</p>
          </div>
        </Card>
      )}

      {/* Download link */}
      {signedUrl && (
        <Alert type="success" style={{ marginBottom:18 }}>
          ✅ Your report is ready!{' '}
          <a href={signedUrl} download target="_blank" rel="noreferrer"
            style={{ color:'var(--teal-dark)', fontWeight:700, textDecoration:'underline' }}>
            Click here to download
          </a>
        </Alert>
      )}

      {/* Table */}
      {submitted && !loading && !polling && data.length === 0 && !signedUrl && !error && (
        <Card style={{ padding:40, textAlign:'center', color:'var(--text-muted)' }}>No transactions found for the selected period.</Card>
      )}

      {data.length > 0 && (
        <Card>
          {/* Toolbar */}
          <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, flexWrap:'wrap' }}>
            <div style={{ position:'relative', flex:'1 1 220px', maxWidth:320 }}>
              <span style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)', display:'flex', pointerEvents:'none' }}><SearchIcon/></span>
              <input value={search} onChange={e=>{ setSearch(e.target.value); setPage(1); }} placeholder="Search here…"
                style={{ width:'100%', height:36, border:'1.5px solid var(--border)', borderRadius:8,
                  paddingLeft:34, paddingRight:12, fontSize:13, color:'var(--text-primary)',
                  background:'var(--surface)', outline:'none', fontFamily:'var(--font)' }}
                onFocus={e=>e.target.style.borderColor='var(--teal)'}
                onBlur={e=>e.target.style.borderColor='var(--border)'}/>
            </div>
            <Button variant="subtle" size="sm" icon={<DownloadIcon/>}>Download All</Button>
          </div>

          <Table columns={COLS} data={paginated} emptyText="No transactions match your search."/>

          {/* Pagination */}
          <div style={{ padding:'12px 16px', borderTop:'1px solid var(--border-light)', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
            <span style={{ fontSize:12.5, color:'var(--text-muted)' }}>
              Showing {filtered.length === 0 ? 0 : (page-1)*PER_PAGE+1}–{Math.min(page*PER_PAGE, filtered.length)} of {filtered.length}
            </span>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontSize:12.5, color:'var(--text-muted)' }}>Row per page</span>
              <span style={{ fontSize:12.5, fontWeight:600 }}>10</span>
              <span style={{ fontSize:12.5, color:'var(--text-muted)', margin:'0 6px' }}>Go to</span>
              <input type="number" min={1} max={totalPages} value={page} onChange={e=>setPage(Math.min(totalPages,Math.max(1,+e.target.value)))}
                style={{ width:44, height:28, border:'1px solid var(--border)', borderRadius:6, textAlign:'center', fontSize:12.5, fontFamily:'var(--font)', outline:'none' }}/>
              <div style={{ display:'flex', gap:4 }}>
                <PgBtn label="‹" disabled={page===1}          onClick={()=>setPage(p=>p-1)}/>
                {[...Array(Math.min(totalPages,7))].map((_,i)=>{
                  const p=i+1;
                  return <PgBtn key={p} label={p} active={p===page} onClick={()=>setPage(p)}/>;
                })}
                <PgBtn label="›" disabled={page>=totalPages}  onClick={()=>setPage(p=>p+1)}/>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

const PgBtn = ({ label, active, disabled, onClick }) => (
  <button onClick={onClick} disabled={disabled}
    style={{ width:28, height:28, borderRadius:6, border: active?'none':'1px solid var(--border)',
      background: active?'var(--teal)':'var(--surface)', color: active?'#fff':'var(--text-secondary)',
      fontWeight: active?700:400, fontSize:12, cursor: disabled?'default':'pointer',
      opacity: disabled?0.45:1, fontFamily:'var(--font)', transition:'all var(--transition)' }}>
    {label}
  </button>
);
