import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

function TableSkeleton() {
  return (
    <>
      {[0,1,2,3].map(i=>(
        <tr key={i} style={{borderBottom:'1px solid var(--border)'}}>
          {[60,48,40,36,40,44,32,64].map((w,j)=>(
            <td key={j} style={{padding:'1rem 1.25rem'}}>
              <div className="shimmer-bg" style={{height:'13px',width:`${w}%`,borderRadius:'6px'}}/>
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

function EmptyState() {
  return (
    <tr><td colSpan={8}>
      <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'1rem',padding:'4rem 2rem'}}>
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
          <rect x="6" y="6" width="60" height="60" rx="16" fill="#eef2ff"/>
          <rect x="18" y="22" width="36" height="5" rx="2.5" fill="#c7d2fe"/>
          <rect x="18" y="33" width="28" height="5" rx="2.5" fill="#e0e7ff"/>
          <rect x="18" y="44" width="20" height="5" rx="2.5" fill="#eef2ff" stroke="#c7d2fe" strokeWidth="1"/>
        </svg>
        <div style={{textAlign:'center'}}>
          <p style={{fontWeight:700,color:'var(--text-heading)',marginBottom:'0.3rem'}}>No forecast records</p>
          <p style={{fontSize:'0.8125rem',color:'var(--text-muted)'}}>Use the Entry page to add your first forecast record.</p>
        </div>
      </div>
    </td></tr>
  );
}

export default function ForecastHistory() {
  const [forecasts, setForecasts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(()=>{
    api.get('/forecasts/').then(res=>setForecasts(res.data.data)).finally(()=>setLoading(false));
  },[]);

  const filtered = forecasts.filter(f =>
    f.sku.toLowerCase().includes(filter.toLowerCase()) ||
    f.category.toLowerCase().includes(filter.toLowerCase()) ||
    f.channel.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div>
      {/* Page header */}
      <div className="section-header animate-fade-in-up">
        <h1 className="section-title">Forecast History</h1>
        <p className="section-sub">All demand forecast records across SKUs, categories and channels</p>
      </div>

      <div className="card animate-fade-in-up delay-100">
        {/* Toolbar */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1.5rem',gap:'1rem',flexWrap:'wrap'}}>
          <div style={{position:'relative',flex:'1',minWidth:'200px',maxWidth:'340px'}}>
            <svg style={{position:'absolute',left:'0.85rem',top:'50%',transform:'translateY(-50%)',color:'var(--text-dim)',pointerEvents:'none'}} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input className="input" style={{paddingLeft:'2.4rem',fontSize:'0.875rem'}}
              placeholder="Search SKU, category, channel…"
              value={filter} onChange={e=>setFilter(e.target.value)}/>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'0.75rem'}}>
            <span style={{fontSize:'0.78rem',color:'var(--text-muted)'}}>
              <b style={{color:'var(--text-heading)'}}>{filtered.length}</b> records
            </span>
          </div>
        </div>

        {/* Table */}
        <div style={{overflowX:'auto',borderRadius:'10px',border:'1px solid var(--border)'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:'0.875rem'}}>
            <thead>
              <tr style={{background:'var(--bg-subtle)'}}>
                {[['SKU','left'],['Category','left'],['Channel','left'],['Period','left'],['Historical','right'],['Forecast','right'],['Δ','right'],['Action','center']].map(([h,a])=>(
                  <th key={h} style={{padding:'0.75rem 1.25rem',textAlign:a as any,fontSize:'0.72rem',fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.07em',borderBottom:'1px solid var(--border)',whiteSpace:'nowrap'}}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? <TableSkeleton/> : filtered.length===0 ? <EmptyState/> : filtered.map((f,idx)=>{
                const delta = f.forecasted_units - f.historical_units;
                const pct = f.historical_units > 0 ? ((delta/f.historical_units)*100).toFixed(1) : '—';
                const isUp = delta >= 0;
                return (
                  <tr key={f.id} className="table-row-hover animate-fade-in-up"
                    style={{borderBottom:'1px solid var(--border)',animationDelay:`${idx*0.04}s`}}>
                    <td style={{padding:'1rem 1.25rem'}}>
                      <span style={{fontWeight:700,color:'var(--text-heading)',fontFamily:'monospace',fontSize:'0.85rem'}}>{f.sku}</span>
                    </td>
                    <td style={{padding:'1rem 1.25rem',color:'var(--text-body)'}}>{f.category}</td>
                    <td style={{padding:'1rem 1.25rem'}}>
                      <span className="chip">{f.channel}</span>
                    </td>
                    <td style={{padding:'1rem 1.25rem',color:'var(--text-muted)',fontSize:'0.82rem'}}>{f.period}</td>
                    <td style={{padding:'1rem 1.25rem',textAlign:'right',color:'var(--text-muted)'}}>{f.historical_units?.toLocaleString()}</td>
                    <td style={{padding:'1rem 1.25rem',textAlign:'right',fontWeight:700,color:'#4f46e5'}}>{f.forecasted_units?.toLocaleString()}</td>
                    <td style={{padding:'1rem 1.25rem',textAlign:'right'}}>
                      <span style={{
                        display:'inline-flex',alignItems:'center',gap:'0.2rem',
                        fontSize:'0.82rem',fontWeight:700,
                        color: isUp ? '#16a34a' : '#dc2626'
                      }}>
                        {isUp ? '↑' : '↓'} {Math.abs(Number(pct))}%
                      </span>
                    </td>
                    <td style={{padding:'1rem 1.25rem',textAlign:'center'}}>
                      <Link to={`/analysis/${f.id}`} className="btn btn-outline"
                        style={{padding:'0.35rem 0.9rem',fontSize:'0.78rem',borderRadius:'8px',gap:'0.3rem'}}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                        </svg>
                        Analyze
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
