import { useEffect, useState } from 'react';
import api from '../api/axios';
import TrendChart from '../components/TrendChart';

interface KPIs { total_skus: number; total_forecasted_units: number; total_historical_units: number; high_risk_count: number; analyzed_count: number; }
interface DashboardData { kpis: KPIs; trends: any[]; }

/* ── KPI Card ─────────────────────────────────────────────── */
function KpiCard({ label, value, sub, accent, icon, delay='0s' }: {
  label: string; value: string|number; sub: string; accent: string; icon: React.ReactNode; delay?: string;
}) {
  return (
    <div className="card kpi-card card-lift animate-fade-in-up"
      style={{'--kpi-accent':accent,'animationDelay':delay} as any}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'1.1rem'}}>
        <span style={{fontSize:'0.72rem',fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.07em'}}>{label}</span>
        <div style={{
          width:'40px',height:'40px',borderRadius:'12px',
          display:'flex',alignItems:'center',justifyContent:'center',
          background:'var(--bg-subtle)',border:'1px solid var(--border)',
          boxShadow:'var(--shadow-sm)',
        }}>{icon}</div>
      </div>
      <p style={{fontSize:'2.1rem',fontWeight:900,color:'var(--text-heading)',lineHeight:1,letterSpacing:'-0.03em',marginBottom:'0.35rem'}}>{value}</p>
      <p style={{fontSize:'0.78rem',color:'var(--text-muted)'}}>{sub}</p>
    </div>
  );
}

/* ── Shimmer skeleton ────────────────────────────────────── */
function KpiSkeleton() {
  return (
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:'1.25rem',marginBottom:'2rem'}}>
      {[0,1,2,3,4].map(i=>(
        <div key={i} className="card" style={{padding:'1.5rem'}}>
          <div className="shimmer-bg" style={{height:'11px',width:'42%',borderRadius:'6px',marginBottom:'1.2rem'}}/>
          <div className="shimmer-bg" style={{height:'38px',width:'55%',borderRadius:'8px',marginBottom:'0.5rem'}}/>
          <div className="shimmer-bg" style={{height:'10px',width:'68%',borderRadius:'6px'}}/>
        </div>
      ))}
    </div>
  );
}

/* ── Empty state illustration ────────────────────────────── */
function EmptyChart() {
  return (
    <div style={{height:'260px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'1rem'}}>
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
        <rect x="8" y="8" width="64" height="64" rx="16" fill="#eef2ff"/>
        <polyline points="20,54 32,40 44,48 56,30 68,24" fill="none" stroke="#c7d2fe" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="56" cy="30" r="5" fill="#6366f1" fillOpacity="0.2"/>
      </svg>
      <div style={{textAlign:'center'}}>
        <p style={{fontWeight:600,color:'var(--text-heading)',marginBottom:'0.25rem'}}>No trend data yet</p>
        <p style={{fontSize:'0.8125rem',color:'var(--text-muted)'}}>Add forecast records to see historical vs forecast trends</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData|null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(()=>{
    api.get('/dashboard/kpis')
      .then(res => setData(res.data.data))
      .catch(()=>setError('Failed to load dashboard. Check that the API is running.'))
      .finally(()=>setLoading(false));
  },[]);

  return (
    <div>
      {/* ── Page header ────────────────────────────────────── */}
      <div className="section-header animate-fade-in-up">
        <h1 className="section-title">Demand Intelligence</h1>
        <p className="section-sub">Real-time CPG forecast insights powered by AI analysis</p>
      </div>

      {loading && <KpiSkeleton />}

      {error && (
        <div className="animate-scale-in" style={{
          display:'flex',alignItems:'center',gap:'0.75rem',
          padding:'1rem 1.25rem',borderRadius:'12px',marginBottom:'1.5rem',
          background:'#fff1f2',border:'1px solid #fecdd3',
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <p style={{fontSize:'0.875rem',color:'#be123c'}}>{error}</p>
        </div>
      )}

      {data && (
        <>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:'1.25rem',marginBottom:'2rem'}}>
            <KpiCard
              label="SKUs Tracked"
              value={data.kpis.total_skus}
              sub="Active forecast records"
              accent="linear-gradient(90deg,#6366f1,#818cf8)"
              delay="0s"
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>}
            />
            <KpiCard
              label="Forecasted Volume"
              value={data.kpis.total_forecasted_units.toLocaleString()}
              sub="Total units across channels"
              accent="linear-gradient(90deg,#3b82f6,#06b6d4)"
              delay="0.08s"
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
            />
            <KpiCard
              label="Historical Volume"
              value={data.kpis.total_historical_units.toLocaleString()}
              sub="Actual units recorded"
              accent="linear-gradient(90deg,#8b5cf6,#a78bfa)"
              delay="0.12s"
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 3 3 21 21 21"/><polyline points="7 16 11 10 15 13 19 8"/></svg>}
            />
            <KpiCard
              label="Analyses Run"
              value={data.kpis.analyzed_count}
              sub="AI reports generated"
              accent="linear-gradient(90deg,#f59e0b,#f97316)"
              delay="0.16s"
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>}
            />
            <KpiCard
              label="High Risk Forecasts"
              value={data.kpis.high_risk_count}
              sub={data.kpis.high_risk_count > 0 ? 'Requires immediate action' : 'No high-risk items'}
              accent={data.kpis.high_risk_count > 0 ? 'linear-gradient(90deg,#f43f5e,#fb923c)' : 'linear-gradient(90deg,#10b981,#34d399)'}
              delay="0.2s"
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={data.kpis.high_risk_count>0?'#f43f5e':'#10b981'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>}
            />
          </div>

          {/* ── Trend chart ──────────────────────────────────── */}
          <div className="card animate-fade-in-up delay-200">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'1.5rem',gap:'1rem',flexWrap:'wrap'}}>
              <div>
                <h2 style={{fontSize:'1rem',fontWeight:700,color:'var(--text-heading)',marginBottom:'0.2rem'}}>Demand Trend Analysis</h2>
                <p style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>Historical vs. Forecast demand with variance — grouped by period</p>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:'1.25rem',fontSize:'0.78rem',color:'var(--text-muted)',flexWrap:'wrap'}}>
                <span style={{display:'flex',alignItems:'center',gap:'0.4rem'}}>
                  <span style={{width:'20px',height:'3px',background:'#6366f1',display:'inline-block',borderRadius:'2px'}}/>Historical
                </span>
                <span style={{display:'flex',alignItems:'center',gap:'0.4rem'}}>
                  <span style={{width:'20px',height:'0',display:'inline-block',borderTop:'2.5px dashed #10b981'}}/>Forecast
                </span>
                <span style={{display:'flex',alignItems:'center',gap:'0.4rem'}}>
                  <span style={{width:'14px',height:'10px',background:'rgba(245,158,11,0.55)',display:'inline-block',borderRadius:'2px'}}/>Variance
                </span>
              </div>
            </div>
            {data.trends.length===0 ? <EmptyChart/> : <TrendChart data={data.trends}/>}
          </div>
        </>
      )}
    </div>
  );
}
