import React, { useState, useRef, useEffect } from 'react';
import { Card, Button, Table, Badge, Modal, Select, Alert, Input, Textarea, PageHeader } from '../components/UI.jsx';
import { SendIcon, ClipboardIcon, FilterIcon, TicketIcon } from '../components/UI.jsx';

/* ── Mock data ── */
const INIT_TICKETS = [
  { id:1, ticketId:'#352355', raisedOn:'15/01/2026, 11:23:32 AM', number:'+91 9349872421', operation:'Transaction Declined', status:'Pending'    },
  { id:2, ticketId:'#352356', raisedOn:'15/01/2026, 11:23:32 AM', number:'+91 9349872421', operation:'Transaction Declined', status:'Unresolved'  },
  { id:3, ticketId:'#352357', raisedOn:'15/01/2026, 11:23:32 AM', number:'+91 9349872421', operation:'Transaction Declined', status:'Resolved'    },
  { id:4, ticketId:'#352358', raisedOn:'15/01/2026, 11:23:32 AM', number:'+91 9349872421', operation:'Transaction Declined', status:'Resolved'    },
];
const INIT_MSGS = [
  { id:1, from:'Program Manager', initials:'PM', time:'01 Mar, 02:42 PM', isSelf:false,
    text:"Hello Support Team, I hope this message finds you well. I recently found out that my account, GamingMaster123, has been banned and I believe this might be a mistake. Could you please provide me with the details of the ban and guide me on how I can appeal this decision? Thanks." },
  { id:2, from:'Support Team',    initials:'ST', time:'02 Mar, 10:12 AM', isSelf:true,
    text:"Hi, thank you for reaching out. We understand your concern regarding the ban. After reviewing your account, we found that it was banned due to violations of our community guidelines, specifically regarding the use of third-party software to alter game dynamics. Please let us know if you have any information that might help us reassess your case." },
];

const REASON_OPTS = [
  { value:'transaction', label:'Transaction Issue'  },
  { value:'device',      label:'Device Issue'       },
  { value:'qr',         label:'QR Code Issue'       },
  { value:'language',   label:'Language Issue'      },
  { value:'account',    label:'Account Issue'       },
  { value:'other',      label:'Other'               },
];

const statusBadge = s => {
  const v = s?.toLowerCase();
  if (v==='resolved') return <Badge variant="success">{s}</Badge>;
  if (v==='pending')  return <Badge variant="warning">{s}</Badge>;
  if (v==='unresolved') return <Badge variant="error">{s}</Badge>;
  return <Badge>{s}</Badge>;
};

export default function Support() {
  const [tickets,       setTickets]      = useState(INIT_TICKETS);
  const [raiseOpen,     setRaiseOpen]    = useState(false);
  const [selectedTkt,   setSelectedTkt]  = useState(null);
  const [closeModal,    setCloseModal]   = useState(false);
  const [toast,         setToast]        = useState('');
  const [messages,      setMessages]     = useState(INIT_MSGS);
  const [replyText,     setReplyText]    = useState('');
  const [form, setForm] = useState({ reason:'', txId:'', description:'', file:null });
  const [submitting,    setSubmitting]   = useState(false);
  const msgEndRef = useRef(null);

  useEffect(() => { if (toast) { const t=setTimeout(()=>setToast(''), 3500); return ()=>clearTimeout(t); } }, [toast]);
  useEffect(() => { if (selectedTkt) msgEndRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages, selectedTkt]);

  const setF = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleRaise = async e => {
    e.preventDefault();
    if (!form.reason) { return; }
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 800));
    const newTkt = {
      id: Date.now(), ticketId: `#${Math.floor(300000 + Math.random()*99999)}`,
      raisedOn: new Date().toLocaleString('en-IN'), number:'+91 9349872421',
      operation: REASON_OPTS.find(r=>r.value===form.reason)?.label || 'General Issue',
      status: 'Pending',
    };
    setTickets(t => [newTkt, ...t]);
    setForm({ reason:'', txId:'', description:'', file:null });
    setRaiseOpen(false);
    setToast('✅ Ticket raised successfully!');
    setSubmitting(false);
  };

  const sendReply = () => {
    if (!replyText.trim()) return;
    setMessages(m => [...m, {
      id: Date.now(), from:'You', initials:'ME', time: new Date().toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}),
      isSelf:true, text: replyText.trim(),
    }]);
    setReplyText('');
  };

  const handleClose = () => {
    setTickets(t => t.map(tk => tk.id===selectedTkt.id ? { ...tk, status:'Resolved' } : tk));
    setSelectedTkt(null); setCloseModal(false);
    setToast('Ticket closed successfully.');
  };

  const COLS = [
    { key:'ticketId',  label:'Transaction ID', render: v => <span style={{ fontFamily:'var(--font-mono)', fontSize:12 }}>{v}</span> },
    { key:'raisedOn',  label:'Raised On' },
    { key:'number',    label:'Number' },
    { key:'operation', label:'Operation' },
    { key:'status',    label:'Status', render: v => statusBadge(v) },
    { key:'action',    label:'Action', render: (_, row) => (
      <Button variant="link" size="sm" onClick={() => setSelectedTkt(row)}>View Details</Button>
    )},
  ];

  return (
    <div className="animate-fade">
      <PageHeader title="Help & Support">
        <Button icon={<ClipboardIcon/>} onClick={() => setRaiseOpen(true)}>Raise a ticket</Button>
      </PageHeader>

      {toast && (
        <Alert type="success" style={{ marginBottom:16, animation:'fadeIn 0.25s ease' }}>{toast}</Alert>
      )}

      <Card>
        <Table columns={COLS} data={tickets} emptyText="No tickets found. Raise a ticket to get started."/>
      </Card>

      {/* ── Raise Query Modal ── */}
      <Modal open={raiseOpen} onClose={() => setRaiseOpen(false)} title="Raise a Query" width={520}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRaiseOpen(false)}>Cancel</Button>
            <Button onClick={handleRaise} loading={submitting} disabled={!form.reason}>Submit</Button>
          </>
        }>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <Select label="Reason" value={form.reason} onChange={setF('reason')} options={REASON_OPTS}
            placeholder="Please Select Reason" required/>
          <Input label="Transaction ID" value={form.txId} onChange={setF('txId')}
            placeholder="Enter the Transaction ID"/>
          <Textarea label="Description" value={form.description} onChange={setF('description')}
            placeholder="Any additional details…" rows={4}/>
          {/* File upload */}
          <div>
            <p style={{ fontSize:12.5, fontWeight:600, color:'var(--text-secondary)', marginBottom:6 }}>Attachment</p>
            <label style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 14px',
              border:'1.5px dashed var(--border)', borderRadius:8, cursor:'pointer',
              background:'var(--surface2)', color:'var(--text-muted)', fontSize:13, transition:'all var(--transition)' }}
              onMouseEnter={e=>e.currentTarget.style.borderColor='var(--teal)'}
              onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>
              <span style={{ fontSize:20 }}>📎</span>
              <div>
                <p style={{ margin:0, fontSize:13, color:'var(--text-secondary)' }}>
                  {form.file ? form.file.name : 'Drag & Drop or '}
                  {!form.file && <span style={{ color:'var(--teal)', textDecoration:'underline' }}>choose file</span>}
                  {!form.file && ' to upload'}
                </p>
                {!form.file && <p style={{ margin:0, fontSize:11, color:'var(--text-muted)', marginTop:2 }}>Select JPG, JPEG, PNG, image, pdf or ms word</p>}
              </div>
              <input type="file" style={{ display:'none' }} accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                onChange={e => setForm(f => ({ ...f, file: e.target.files[0] }))}/>
            </label>
            {form.file && (
              <div style={{ marginTop:8, display:'flex', alignItems:'center', gap:8, padding:'8px 12px',
                background:'var(--teal-xlight)', borderRadius:6, fontSize:12.5 }}>
                <span>📄</span>
                <span style={{ flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{form.file.name}</span>
                <button onClick={() => setForm(f=>({...f,file:null}))} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--error)', fontSize:16 }}>×</button>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* ── Ticket Detail Modal ── */}
      {selectedTkt && (
        <Modal open={!!selectedTkt} onClose={() => setSelectedTkt(null)} title={`Ticket ID: ${selectedTkt.ticketId}`} width={640}
          footer={
            <div style={{ display:'flex', justifyContent:'space-between', width:'100%' }}>
              <Button variant="ghost" onClick={() => setCloseModal(true)}>Close Ticket</Button>
              <Button variant="subtle" onClick={() => setSelectedTkt(null)}>Back</Button>
            </div>
          }>
          {/* Ticket meta */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14, marginBottom:20,
            padding:'14px 16px', background:'var(--surface2)', borderRadius:10, border:'1px solid var(--border-light)' }}>
            <MetaItem label="Reason Type"    value={selectedTkt.operation}/>
            <MetaItem label="Transaction ID" value={selectedTkt.ticketId} mono/>
            <MetaItem label="Status"         value={statusBadge(selectedTkt.status)}/>
            <MetaItem label="Raised Date"    value={selectedTkt.raisedOn?.split(',')[0]}/>
            <MetaItem label="Number"         value={selectedTkt.number}/>
            <MetaItem label="Description"    value="Transaction declined by bank"/>
          </div>

          {/* Chat */}
          <div style={{ marginBottom:12 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
              <h4 style={{ fontSize:14, fontWeight:700, margin:0 }}>Messages</h4>
              <Button variant="subtle" size="sm">Show Older Messages</Button>
            </div>

            <div style={{ maxHeight:260, overflowY:'auto', display:'flex', flexDirection:'column', gap:14,
              padding:'4px 2px' }}>
              {messages.map(msg => (
                <div key={msg.id} style={{ display:'flex', gap:10, flexDirection: msg.isSelf?'row-reverse':'row', alignItems:'flex-start' }}>
                  <div style={{ width:36, height:36, borderRadius:'50%', flexShrink:0,
                    background: msg.isSelf?'var(--teal)':'var(--primary)', color:'white',
                    display:'flex', alignItems:'center', justifyContent:'center', fontSize:11.5, fontWeight:700 }}>
                    {msg.initials}
                  </div>
                  <div style={{ maxWidth:'76%' }}>
                    <div style={{ display:'flex', gap:8, alignItems:'baseline', marginBottom:5, flexDirection: msg.isSelf?'row-reverse':'row' }}>
                      <span style={{ fontSize:12.5, fontWeight:700, color:'var(--text-primary)' }}>{msg.from}</span>
                      <span style={{ fontSize:11, color:'var(--text-muted)' }}>{msg.time}</span>
                    </div>
                    <div style={{ background: msg.isSelf?'var(--teal-xlight)':'var(--surface2)',
                      border:`1px solid ${msg.isSelf?'var(--teal)':'var(--border)'}`,
                      borderRadius: msg.isSelf?'14px 14px 4px 14px':'14px 14px 14px 4px',
                      padding:'10px 14px', fontSize:13, lineHeight:1.65, color:'var(--text-primary)' }}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={msgEndRef}/>
            </div>
          </div>

          {/* Reply box */}
          <div style={{ display:'flex', gap:10, alignItems:'center', borderTop:'1px solid var(--border)', paddingTop:14 }}>
            <div style={{ width:34, height:34, borderRadius:'50%', background:'var(--teal)', color:'white',
              display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, flexShrink:0 }}>
              ME
            </div>
            <input value={replyText} onChange={e=>setReplyText(e.target.value)}
              onKeyDown={e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendReply(); }}}
              placeholder="Reply here…"
              style={{ flex:1, height:40, border:'1.5px solid var(--border)', borderRadius:8, padding:'0 14px',
                fontSize:13.5, fontFamily:'var(--font)', outline:'none', background:'var(--surface)' }}
              onFocus={e=>e.target.style.borderColor='var(--teal)'}
              onBlur={e=>e.target.style.borderColor='var(--border)'}/>
            <button onClick={sendReply} disabled={!replyText.trim()}
              style={{ width:40, height:40, borderRadius:9, background: replyText.trim()?'var(--teal)':'var(--border)',
                border:'none', cursor: replyText.trim()?'pointer':'default',
                display:'flex', alignItems:'center', justifyContent:'center', color:'white', flexShrink:0,
                transition:'background var(--transition)' }}>
              <SendIcon/>
            </button>
          </div>
        </Modal>
      )}

      {/* ── Close Ticket Confirm ── */}
      <Modal open={closeModal} title="Close Ticket?" width={440}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCloseModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleClose}>Close</Button>
          </>
        }>
        {selectedTkt && (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 14px',
              background:'var(--surface2)', borderRadius:9, border:'1px solid var(--border)' }}>
              <span style={{ fontSize:18 }}>🏷️</span>
              <span style={{ fontWeight:700, fontFamily:'var(--font-mono)', fontSize:14 }}>
                Ticket ID: {selectedTkt.ticketId}
              </span>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <MetaItem label="Reason Type"    value={selectedTkt.operation}/>
              <MetaItem label="Raised Date"    value={selectedTkt.raisedOn?.split(',')[0]}/>
              <MetaItem label="Transaction ID" value={selectedTkt.ticketId} mono/>
              <MetaItem label="Status"         value={<Badge variant="warning">In Progress</Badge>}/>
            </div>
            <Alert type="warning">Are you sure you want to close this ticket? This action cannot be undone.</Alert>
          </div>
        )}
      </Modal>
    </div>
  );
}

const MetaItem = ({ label, value, mono }) => (
  <div>
    <p style={{ fontSize:11.5, color:'var(--text-muted)', fontWeight:600, margin:'0 0 4px', textTransform:'uppercase', letterSpacing:'0.04em' }}>{label}</p>
    <div style={{ fontSize:13.5, fontWeight:600, color:'var(--text-primary)', fontFamily: mono?'var(--font-mono)':'var(--font)' }}>{value || '—'}</div>
  </div>
);
