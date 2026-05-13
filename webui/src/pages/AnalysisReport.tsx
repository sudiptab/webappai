import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';

const riskConfig: Record<string, {badge: string; bg: string; border: string; icon: string}> = {
  HIGH:   { badge:'badge badge-high',   bg:'#fff1f2', border:'#fecdd3', icon:'🔴' },
  MEDIUM: { badge:'badge badge-medium', bg:'#fffbeb', border:'#fde68a', icon:'🟡' },
  LOW:    { badge:'badge badge-low',    bg:'#f0fdf4', border:'#bbf7d0', icon:'🟢' },
};

/* ── Spinner ──────────────────────────────────────────────── */
function Spinner({size=40}:{size?:number}) {
  return (
    <div style={{
      width:size,height:size,borderRadius:'50%',
      border:`${size/12}px solid #e0e7ff`,
      borderTopColor:'#6366f1',
      animation:'spin 0.8s linear infinite',
    }}/>
  );
}

/* ── Generating state ─────────────────────────────────────── */
function GeneratingCard() {
  return (
    <div className="card animate-scale-in" style={{textAlign:'center',padding:'4rem 2rem'}}>
      <div style={{display:'flex',justifyContent:'center',marginBottom:'1.5rem'}}>
        {/* Concentric rings animation */}
        <div style={{position:'relative',width:'80px',height:'80px',display:'flex',alignItems:'center',justifyContent:'center'}}>
          <div style={{position:'absolute',width:'80px',height:'80px',borderRadius:'50%',border:'2px solid #e0e7ff',animation:'spin 3s linear infinite'}}/>
          <div style={{position:'absolute',width:'60px',height:'60px',borderRadius:'50%',border:'2px solid #c7d2fe',animation:'spin 2s linear infinite reverse'}}/>
          <div style={{width:'44px',height:'44px',borderRadius:'12px',background:'linear-gradient(135deg,#6366f1,#4f46e5)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 4px 16px rgba(99,102,241,0.35)'}}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a10 10 0 0 1 10 10"/><path d="M12 6v6l4 2"/>
            </svg>
          </div>
        </div>
      </div>
      <h3 style={{fontSize:'1.125rem',fontWeight:800,color:'var(--text-heading)',marginBottom:'0.5rem'}}>Generating AI Analysis</h3>
      <p style={{fontSize:'0.875rem',color:'var(--text-muted)',maxWidth:'320px',margin:'0 auto 1.5rem',lineHeight:1.6}}>
        LangChain is processing your forecast data. This typically takes 5–15 seconds.
      </p>
      {/* Animated dots */}
      <div style={{display:'flex',gap:'6px',justifyContent:'center'}}>
        {[0,1,2].map(i=>(
          <div key={i} style={{
            width:'8px',height:'8px',borderRadius:'50%',background:'#6366f1',
            animation:`pulse-dot 1.2s ${i*0.2}s ease-in-out infinite`,
          }}/>
        ))}
      </div>
    </div>
  );
}

/* ── Failed state ─────────────────────────────────────────── */
function FailedCard({msg}:{msg?:string}) {
  return (
    <div className="card animate-scale-in" style={{borderColor:'#fecdd3',marginBottom:'1.5rem'}}>
      <div style={{display:'flex',gap:'1.1rem',alignItems:'flex-start'}}>
        <div style={{flexShrink:0,width:'44px',height:'44px',borderRadius:'12px',background:'#fff1f2',display:'flex',alignItems:'center',justifyContent:'center'}}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <div>
          <h3 style={{fontWeight:700,color:'#be123c',marginBottom:'0.4rem'}}>Analysis Failed</h3>
          <p style={{fontSize:'0.875rem',color:'#6b7280',lineHeight:1.6}}>
            {msg || 'The LLM service returned an error.'} <br/>
            <span style={{fontSize:'0.8125rem',color:'#9ca3af'}}>Check that your API key is configured in <code style={{background:'#f1f5f9',padding:'0.1em 0.35em',borderRadius:'4px',fontSize:'0.85em'}}>api/.env</code></span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AnalysisReport() {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [contextInput, setContextInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const pollRef = useRef<ReturnType<typeof setTimeout>|null>(null);

  const clearPoll = () => { if (pollRef.current) clearTimeout(pollRef.current); };

  const fetchReport = useCallback(async () => {
    try {
      const res = await api.get(`/analyses/${id}`);
      const r = res.data.data;
      setReport(r);
      if (r.status === 'PENDING') {
        pollRef.current = setTimeout(fetchReport, 3000);
      } else {
        setLoading(false); setIsGenerating(false);
      }
    } catch (e: any) {
      if (e.response?.status === 404) triggerAnalysis('');
      else { setLoading(false); setIsGenerating(false); }
    }
  }, [id]);

  const triggerAnalysis = async (ctx: string) => {
    clearPoll(); setIsGenerating(true); setReport(null);
    try {
      await api.post('/analyses/', { forecast_id: id, additional_context: ctx || undefined });
      pollRef.current = setTimeout(fetchReport, 2000);
    } catch { setIsGenerating(false); }
  };

  useEffect(() => { fetchReport(); return () => clearPoll(); }, [fetchReport]);

  const isPending = isGenerating || report?.status === 'PENDING';
  const risk = riskConfig[report?.risk_level] ?? riskConfig['LOW'];

  return (
    <div>
      {/* Page header */}
      <div className="animate-fade-in-up" style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:'1rem',marginBottom:'2rem',flexWrap:'wrap'}}>
        <div>
          <Link to="/forecasts" style={{display:'inline-flex',alignItems:'center',gap:'0.35rem',fontSize:'0.8125rem',color:'var(--text-muted)',textDecoration:'none',marginBottom:'0.75rem',transition:'color 0.15s'}}
            onMouseEnter={e=>(e.currentTarget.style.color='var(--indigo)')}
            onMouseLeave={e=>(e.currentTarget.style.color='var(--text-muted)')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            Back to History
          </Link>
          <h1 className="section-title">AI Analysis Report</h1>
          <p className="section-sub">
            {report?.provider_used ? `Powered by LangChain · Provider: ${report.provider_used}` : 'LangChain Demand Explainability'}
          </p>
        </div>
        <button className="btn btn-ghost" onClick={()=>globalThis.print()} style={{gap:'0.5rem'}}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
            <rect x="6" y="14" width="12" height="8"/>
          </svg>
          Export PDF
        </button>
      </div>

      {/* Loading / Generating */}
      {(loading || isPending) && <GeneratingCard/>}

      {/* Failed */}
      {!loading && !isPending && report?.status === 'FAILED' && <FailedCard msg={report?.explanation}/>}

      {/* Completed */}
      {!loading && !isPending && report?.status === 'COMPLETED' && (
        <>
          {/* Summary strip */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:'1rem',marginBottom:'1.5rem'}}>
            {/* Risk */}
            <div className="card animate-bounce-in delay-50">
              <p style={{fontSize:'0.72rem',fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:'0.6rem'}}>Risk Level</p>
              <div style={{display:'flex',alignItems:'center',gap:'0.6rem'}}>
                <div style={{width:'12px',height:'12px',borderRadius:'50%',background: report.risk_level==='HIGH'?'#f43f5e':report.risk_level==='MEDIUM'?'#f59e0b':'#10b981',boxShadow:`0 0 0 4px ${report.risk_level==='HIGH'?'rgba(244,63,94,0.15)':report.risk_level==='MEDIUM'?'rgba(245,158,11,0.15)':'rgba(16,185,129,0.15)'}`}}/>
                <span className={risk.badge}>{report.risk_level}</span>
              </div>
            </div>

            {/* Confidence */}
            <div className="card animate-bounce-in delay-100" style={{gridColumn:'span 2'}}>
              <p style={{fontSize:'0.72rem',fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:'0.6rem'}}>Confidence Score</p>
              <div style={{display:'flex',alignItems:'center',gap:'1rem'}}>
                <span style={{fontSize:'1.75rem',fontWeight:900,color:'var(--text-heading)',flexShrink:0}}>{report.confidence_score?.toFixed(0)}%</span>
                <div style={{flex:1}}>
                  <div className="progress-track">
                    <div className="progress-fill" style={{width:`${report.confidence_score}%`}}/>
                  </div>
                </div>
              </div>
            </div>

            {/* Provider */}
            <div className="card animate-bounce-in delay-150">
              <p style={{fontSize:'0.72rem',fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:'0.6rem'}}>LLM Provider</p>
              <span style={{fontWeight:700,color:'#4f46e5',textTransform:'capitalize',fontSize:'0.9375rem'}}>{report.provider_used}</span>
            </div>
          </div>

          {/* Explanation */}
          <div className="card animate-fade-in-up delay-200" style={{marginBottom:'1.25rem'}}>
            <div style={{display:'flex',alignItems:'center',gap:'0.6rem',marginBottom:'1.1rem'}}>
              <div style={{width:'36px',height:'36px',borderRadius:'10px',background:'#eef2ff',display:'flex',alignItems:'center',justifyContent:'center'}}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
                </svg>
              </div>
              <h3 style={{fontWeight:700,color:'var(--text-heading)',fontSize:'1rem'}}>Forecast Explanation</h3>
            </div>
            <p style={{color:'var(--text-body)',lineHeight:1.75,fontSize:'0.9375rem'}}>{report.explanation}</p>
          </div>

          {/* Actions */}
          <div className="card animate-fade-in-up delay-300" style={{marginBottom:'1.25rem'}}>
            <div style={{display:'flex',alignItems:'center',gap:'0.6rem',marginBottom:'1.1rem'}}>
              <div style={{width:'36px',height:'36px',borderRadius:'10px',background:'#f0fdf4',display:'flex',alignItems:'center',justifyContent:'center'}}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                </svg>
              </div>
              <h3 style={{fontWeight:700,color:'var(--text-heading)',fontSize:'1rem'}}>Recommended Actions</h3>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:'0.75rem'}}>
              {report.recommended_actions?.map((action: string, idx: number) => (
                <div key={action} className="animate-slide-in-right" style={{
                  display:'flex',gap:'0.9rem',alignItems:'flex-start',
                  padding:'0.9rem 1.1rem',borderRadius:'10px',
                  background:'#f0fdf4',border:'1px solid #bbf7d0',
                  animationDelay:`${0.35+idx*0.08}s`,
                }}>
                  <div style={{flexShrink:0,width:'26px',height:'26px',borderRadius:'8px',background:'#dcfce7',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.75rem',fontWeight:800,color:'#16a34a'}}>{idx+1}</div>
                  <p style={{fontSize:'0.875rem',color:'var(--text-body)',lineHeight:1.6,margin:0}}>{action}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Regenerate with context – always visible once not loading */}
      {!loading && (
        <div className="card animate-fade-in-up delay-400" style={{borderStyle:'dashed',borderColor:'rgba(99,102,241,0.3)',background:'var(--bg-subtle)'}}>
          <div style={{display:'flex',alignItems:'center',gap:'0.6rem',marginBottom:'0.5rem'}}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.36"/>
            </svg>
            <h3 style={{fontWeight:700,color:'var(--text-heading)',fontSize:'0.9375rem'}}>Regenerate with Context</h3>
          </div>
          <p style={{fontSize:'0.8125rem',color:'var(--text-muted)',marginBottom:'1rem'}}>
            Provide additional analyst context to generate a more targeted AI explanation.
          </p>
          <div style={{display:'flex',gap:'0.75rem',flexWrap:'wrap'}}>
            <input className="input" style={{flex:1,minWidth:'220px',fontSize:'0.875rem'}}
              placeholder="e.g. Competitor ran a promotion this quarter…"
              value={contextInput} onChange={e=>setContextInput(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&!isPending&&triggerAnalysis(contextInput)}/>
            <button className="btn btn-primary" onClick={()=>triggerAnalysis(contextInput)} disabled={isPending}>
              {isPending
                ? <><span className="spin" style={{width:'14px',height:'14px',border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',display:'inline-block'}}/>Generating…</>
                : <>↻ Regenerate</>
              }
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
