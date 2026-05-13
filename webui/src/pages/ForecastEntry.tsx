import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

type ManualFormData = {
  sku: string; category: string; channel: string; period: string;
  forecasted_units: number; historical_units: number;
};

const CATEGORIES = ['Beverages','Snacks','Dairy','Frozen Foods','Personal Care','Household','Other'];
const CHANNELS   = ['Retail','Wholesale','E-commerce','Direct','Distributor'];

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'0.4rem'}}>
      <label style={{fontSize:'0.8125rem',fontWeight:600,color:'var(--text-body)'}}>{label}</label>
      {children}
      {error && <p style={{fontSize:'0.75rem',color:'#dc2626'}}>{error}</p>}
    </div>
  );
}

export default function ForecastEntry() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'manual'|'csv'>('manual');
  const { register, handleSubmit, reset, formState:{errors,isSubmitting} } = useForm<ManualFormData>();
  const [submitMsg, setSubmitMsg] = useState<{type:'ok'|'err';text:string}|null>(null);

  const onSubmit = async (data: ManualFormData) => {
    setSubmitMsg(null);
    try {
      await api.post('/forecasts/', { ...data, forecasted_units:Number(data.forecasted_units), historical_units:Number(data.historical_units) });
      setSubmitMsg({ type:'ok', text:'Forecast record created successfully!' });
      reset();
    } catch (e:any) {
      setSubmitMsg({ type:'err', text: e.response?.data?.detail?.error || 'Failed to save record.' });
    }
  };

  const fileRef = useRef<HTMLInputElement>(null);
  const [csvFile, setCsvFile]       = useState<File|null>(null);
  const [csvRows, setCsvRows]       = useState<{row:number;sku?:string;status:'ok'|'error'}[]>([]);
  const [csvUploading, setCsvUploading] = useState(false);
  const [csvDone, setCsvDone]       = useState(false);
  const [csvError, setCsvError]     = useState('');

  const handleCsvUpload = async () => {
    if (!csvFile) return;
    setCsvUploading(true); setCsvError(''); setCsvRows([]); setCsvDone(false);
    const form = new FormData();
    form.append('file', csvFile);
    try {
      const res = await api.post('/forecasts/bulk', form, { headers:{'Content-Type':'multipart/form-data'} });
      const records: any[] = res.data.data || [];
      setCsvRows(records.map((r,i)=>({ row:i+1, sku:r.sku, status:'ok' as const })));
      setCsvDone(true);
    } catch (e:any) {
      setCsvError(e.response?.data?.detail?.error || 'Upload failed');
    } finally { setCsvUploading(false); }
  };

  const Tab = ({ id, label }: { id: 'manual'|'csv'; label: string }) => (
    <button onClick={()=>setActiveTab(id)} style={{
      padding:'0.5rem 1.2rem',borderRadius:'8px',fontWeight:600,fontSize:'0.875rem',
      cursor:'pointer',border:'none',transition:'all 0.15s',
      background: activeTab===id ? 'white' : 'transparent',
      color: activeTab===id ? 'var(--indigo)' : 'var(--text-muted)',
      boxShadow: activeTab===id ? 'var(--shadow-sm)' : 'none',
    }}>{label}</button>
  );

  return (
    <div>
      <div className="section-header animate-fade-in-up">
        <h1 className="section-title">Forecast Entry</h1>
        <p className="section-sub">Add demand forecast records manually or import in bulk via CSV</p>
      </div>

      {/* Tab switcher */}
      <div className="animate-fade-in-up delay-100" style={{display:'inline-flex',padding:'4px',borderRadius:'10px',background:'var(--bg-subtle)',border:'1px solid var(--border)',marginBottom:'1.75rem'}}>
        <Tab id="manual" label="Manual Entry"/>
        <Tab id="csv" label="CSV Import"/>
      </div>

      {/* MANUAL TAB */}
      {activeTab==='manual' && (
        <div className="card animate-fade-in-up">
          <div style={{display:'flex',alignItems:'center',gap:'0.75rem',marginBottom:'1.5rem',paddingBottom:'1.25rem',borderBottom:'1px solid var(--border)'}}>
            <div style={{width:'40px',height:'40px',borderRadius:'11px',background:'#eef2ff',display:'flex',alignItems:'center',justifyContent:'center'}}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </div>
            <div>
              <h2 style={{fontSize:'1rem',fontWeight:700,color:'var(--text-heading)'}}>New Forecast Record</h2>
              <p style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>Fill in the fields below to add a single demand forecast</p>
            </div>
          </div>

          {submitMsg && (
            <div className="animate-scale-in" style={{display:'flex',alignItems:'center',gap:'0.65rem',padding:'0.85rem 1rem',borderRadius:'10px',marginBottom:'1.25rem',background:submitMsg.type==='ok'?'#f0fdf4':'#fff1f2',border:`1px solid ${submitMsg.type==='ok'?'#bbf7d0':'#fecdd3'}`}}>
              {submitMsg.type==='ok'
                ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>}
              <p style={{fontSize:'0.875rem',color:submitMsg.type==='ok'?'#15803d':'#be123c',fontWeight:500}}>{submitMsg.text}</p>
              {submitMsg.type==='ok' && <button onClick={()=>navigate('/forecasts')} style={{marginLeft:'auto',fontSize:'0.78rem',color:'#16a34a',background:'none',border:'none',cursor:'pointer',fontWeight:600,textDecoration:'underline'}}>View History →</button>}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:'1.1rem',marginBottom:'1.5rem'}}>
              <Field label="SKU ID" error={errors.sku?.message}>
                <input className="input" placeholder="e.g. SKU-1001" {...register('sku',{required:'SKU is required'})}/>
              </Field>
              <Field label="Category" error={errors.category?.message}>
                <select className="input" style={{appearance:'none',cursor:'pointer'}} {...register('category',{required:'Category is required'})}>
                  <option value="">Select…</option>
                  {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Distribution Channel" error={errors.channel?.message}>
                <select className="input" style={{appearance:'none',cursor:'pointer'}} {...register('channel',{required:'Channel is required'})}>
                  <option value="">Select…</option>
                  {CHANNELS.map(c=><option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Period (e.g. 2026-Q1)" error={errors.period?.message}>
                <input className="input" placeholder="2026-Q1" {...register('period',{required:'Period is required',pattern:{value:/^\d{4}-Q[1-4]$/,message:'Format: YYYY-Q1…Q4'}})}/>
              </Field>
              <Field label="Historical Units (Actual)" error={errors.historical_units?.message}>
                <input className="input" type="number" placeholder="0" {...register('historical_units',{required:'Required',min:{value:0,message:'Must be ≥ 0'}})}/>
              </Field>
              <Field label="Forecasted Units" error={errors.forecasted_units?.message}>
                <input className="input" type="number" placeholder="0" {...register('forecasted_units',{required:'Required',min:{value:0,message:'Must be ≥ 0'}})}/>
              </Field>
            </div>
            <div style={{display:'flex',gap:'0.75rem',justifyContent:'flex-end'}}>
              <button type="button" className="btn btn-ghost" onClick={()=>{reset();setSubmitMsg(null);}}>Clear</button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? <><span className="spin" style={{width:'14px',height:'14px',border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',display:'inline-block'}}/>Saving…</> : '+ Save Record'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CSV TAB */}
      {activeTab==='csv' && (
        <div className="card animate-fade-in-up">
          <div style={{display:'flex',alignItems:'center',gap:'0.75rem',marginBottom:'1.5rem',paddingBottom:'1.25rem',borderBottom:'1px solid var(--border)'}}>
            <div style={{width:'40px',height:'40px',borderRadius:'11px',background:'#eef2ff',display:'flex',alignItems:'center',justifyContent:'center'}}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            </div>
            <div>
              <h2 style={{fontSize:'1rem',fontWeight:700,color:'var(--text-heading)'}}>Bulk CSV Import</h2>
              <p style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>Upload a CSV file to import multiple forecast records at once</p>
            </div>
          </div>

          <div style={{padding:'0.85rem 1rem',borderRadius:'10px',background:'#eff6ff',border:'1px solid #bfdbfe',marginBottom:'1.25rem'}}>
            <p style={{fontSize:'0.78rem',fontWeight:700,color:'#1d4ed8',marginBottom:'0.4rem'}}>Required CSV Columns</p>
            <div style={{display:'flex',flexWrap:'wrap',gap:'0.4rem'}}>
              {['sku','category','channel','period','forecasted_units','historical_units'].map(col=>(
                <code key={col} style={{fontSize:'0.75rem',background:'white',padding:'0.15em 0.5em',borderRadius:'4px',color:'#4338ca',border:'1px solid #c7d2fe'}}>{col}</code>
              ))}
            </div>
          </div>

          <div
            onDragOver={e=>e.preventDefault()}
            onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f?.name.endsWith('.csv')){setCsvFile(f);setCsvRows([]);setCsvDone(false);setCsvError('');}}}
            onClick={()=>fileRef.current?.click()}
            style={{border:`2px dashed ${csvFile?'#6366f1':'var(--border)'}`,borderRadius:'12px',padding:'2.5rem 1.5rem',textAlign:'center',cursor:'pointer',background:csvFile?'#eef2ff':'var(--bg-subtle)',transition:'all 0.2s',marginBottom:'1.25rem'}}
          >
            <input ref={fileRef} type="file" accept=".csv" style={{display:'none'}}
              onChange={e=>{const f=e.target.files?.[0];if(f){setCsvFile(f);setCsvRows([]);setCsvDone(false);setCsvError('');};}}/>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={csvFile?'#6366f1':'#9ca3af'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{margin:'0 auto 0.75rem',display:'block'}}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/>
            </svg>
            {csvFile
              ? <p style={{fontWeight:700,color:'#4f46e5'}}>{csvFile.name}</p>
              : <><p style={{fontWeight:600,color:'var(--text-heading)',marginBottom:'0.25rem'}}>Drag & drop CSV here</p><p style={{fontSize:'0.8125rem',color:'var(--text-muted)'}}>or <span style={{color:'var(--indigo)',fontWeight:600}}>click to browse</span></p></>
            }
          </div>

          {csvError && <div style={{padding:'0.85rem 1rem',borderRadius:'10px',background:'#fff1f2',border:'1px solid #fecdd3',marginBottom:'1rem',fontSize:'0.875rem',color:'#be123c'}}>{csvError}</div>}
          {csvDone && <div style={{padding:'0.85rem 1rem',borderRadius:'10px',background:'#f0fdf4',border:'1px solid #bbf7d0',marginBottom:'1rem',fontSize:'0.875rem',color:'#15803d',fontWeight:500}}>✓ Successfully imported {csvRows.length} records!</div>}

          <div style={{display:'flex',gap:'0.75rem',justifyContent:'flex-end'}}>
            {csvFile && !csvDone && <button className="btn btn-ghost" onClick={()=>{setCsvFile(null);if(fileRef.current)fileRef.current.value='';}}>Clear</button>}
            <button className="btn btn-primary" onClick={handleCsvUpload} disabled={!csvFile||csvUploading||csvDone}>
              {csvUploading ? <><span className="spin" style={{width:'14px',height:'14px',border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',display:'inline-block'}}/>Uploading…</> : csvDone ? '✓ Done' : 'Upload CSV'}
            </button>
          </div>

          {csvRows.length>0 && (
            <div style={{marginTop:'1.25rem',borderRadius:'10px',border:'1px solid var(--border)',overflow:'hidden'}}>
              <table style={{width:'100%',borderCollapse:'collapse',fontSize:'0.8125rem'}}>
                <thead style={{background:'var(--bg-subtle)'}}>
                  <tr>
                    {['Row','SKU','Status'].map(h=><th key={h} style={{padding:'0.6rem 1rem',textAlign:'left',color:'var(--text-muted)',fontWeight:600,textTransform:'uppercase',fontSize:'0.72rem',letterSpacing:'0.06em',borderBottom:'1px solid var(--border)'}}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {csvRows.map(row=>(
                    <tr key={row.row} style={{borderBottom:'1px solid var(--border)'}}>
                      <td style={{padding:'0.6rem 1rem',color:'var(--text-muted)'}}>{row.row}</td>
                      <td style={{padding:'0.6rem 1rem',fontFamily:'monospace',color:'var(--text-heading)'}}>{row.sku}</td>
                      <td style={{padding:'0.6rem 1rem'}}><span className={row.status==='ok'?'badge badge-low':'badge badge-high'}>{row.status==='ok'?'Imported':'Error'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
