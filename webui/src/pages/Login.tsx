import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

/* ── Inline SVG illustration ─────────────────────────────── */
const DashboardIllustration = () => (
  <svg viewBox="0 0 420 320" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:'100%',maxWidth:'420px'}}>
    {/* Background card */}
    <rect x="30" y="40" width="360" height="240" rx="18" fill="white" stroke="#e4eaf4" strokeWidth="1.5"/>
    {/* Top bar */}
    <rect x="30" y="40" width="360" height="48" rx="18" fill="#6366f1"/>
    <rect x="30" y="72" width="360" height="16" rx="0" fill="#6366f1"/>
    <circle cx="62" cy="64" r="8" fill="white" fillOpacity="0.3"/>
    <circle cx="86" cy="64" r="8" fill="white" fillOpacity="0.2"/>
    <circle cx="110" cy="64" r="8" fill="white" fillOpacity="0.15"/>
    {/* KPI cards row */}
    <rect x="52" y="106" width="96" height="56" rx="10" fill="#eef2ff" stroke="#e0e7ff" strokeWidth="1"/>
    <rect x="162" y="106" width="96" height="56" rx="10" fill="#f0fdf4" stroke="#bbf7d0" strokeWidth="1"/>
    <rect x="272" y="106" width="96" height="56" rx="10" fill="#fff7ed" stroke="#fed7aa" strokeWidth="1"/>
    <text x="100" y="128" textAnchor="middle" fontSize="9" fill="#6366f1" fontFamily="Inter,sans-serif" fontWeight="700">FORECAST</text>
    <text x="100" y="148" textAnchor="middle" fontSize="18" fill="#0f1728" fontFamily="Inter,sans-serif" fontWeight="800">23.5k</text>
    <text x="210" y="128" textAnchor="middle" fontSize="9" fill="#16a34a" fontFamily="Inter,sans-serif" fontWeight="700">SKUS</text>
    <text x="210" y="148" textAnchor="middle" fontSize="18" fill="#0f1728" fontFamily="Inter,sans-serif" fontWeight="800">142</text>
    <text x="320" y="128" textAnchor="middle" fontSize="9" fill="#d97706" fontFamily="Inter,sans-serif" fontWeight="700">AT RISK</text>
    <text x="320" y="148" textAnchor="middle" fontSize="18" fill="#0f1728" fontFamily="Inter,sans-serif" fontWeight="800">7</text>
    {/* Chart area */}
    <rect x="52" y="178" width="316" height="82" rx="10" fill="#fafbff" stroke="#e4eaf4" strokeWidth="1"/>
    {/* Chart line - historical */}
    <polyline
      points="70,240 100,230 130,238 160,220 190,215 220,205 250,210 280,195 310,188 340,185"
      fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray="1000" strokeDashoffset="1000"
      style={{animation:'draw-line 1.6s 0.5s ease both'}}
    />
    {/* Chart line - forecast dashed */}
    <polyline
      points="310,188 330,182 350,176"
      fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray="5 4"
    />
    {/* Data dots */}
    {[[70,240],[130,238],[190,215],[250,210],[310,188]].map(([cx,cy],i)=>(
      <circle key={i} cx={cx} cy={cy} r="3.5" fill="#6366f1" stroke="white" strokeWidth="1.5"
        style={{animation:`fadeIn 0.3s ${0.8+i*0.1}s both`}}/>
    ))}
  </svg>
);

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);
      const res = await api.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      login(res.data.data.access_token, res.data.data.role);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail?.error || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-bg" style={{minHeight:'100vh',display:'flex',alignItems:'stretch'}}>
      {/* ── Left panel – illustration ──────────────────────── */}
      <div className="hero-gradient animate-fade-in" style={{
        flex:'1 1 55%',
        display:'flex',flexDirection:'column',
        alignItems:'center',justifyContent:'center',
        padding:'3rem 4rem',
        borderRight:'1px solid #e4eaf4',
        gap:'2.5rem',
        minHeight:'100vh',
      }}>
        {/* Brand */}
        <div style={{width:'100%',maxWidth:'420px'}}>
          <div style={{display:'flex',alignItems:'center',gap:'0.75rem',marginBottom:'2.5rem'}}>
            <div style={{
              width:'44px',height:'44px',borderRadius:'12px',
              background:'linear-gradient(135deg,#6366f1,#4f46e5)',
              display:'flex',alignItems:'center',justifyContent:'center',
              boxShadow:'0 6px 20px rgba(99,102,241,0.35)',
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <span style={{fontWeight:800,fontSize:'1.25rem',color:'#0f1728',letterSpacing:'-0.02em'}}>ForecastIQ</span>
          </div>

          {/* Headline */}
          <h1 style={{fontSize:'2.5rem',fontWeight:900,lineHeight:1.1,color:'#0f1728',letterSpacing:'-0.03em',marginBottom:'1rem'}}>
            AI-powered demand<br/>
            <span className="text-gradient">intelligence</span><br/>
            for CPG teams
          </h1>
          <p style={{fontSize:'1rem',color:'#6b7280',lineHeight:1.7,marginBottom:'2rem'}}>
            Turn raw forecast data into clear, actionable natural-language insights. Reduce stockouts and overstock before they happen.
          </p>

          {/* Feature chips */}
          <div style={{display:'flex',flexWrap:'wrap',gap:'0.5rem',marginBottom:'2.5rem'}}>
            {['JWT Auth','Role-based Access','LangChain AI','Async Reports','CSV Import','PDF Export'].map(f=>(
              <span key={f} className="chip" style={{background:'white',color:'#4338ca',border:'1px solid #e0e7ff'}}>✓ {f}</span>
            ))}
          </div>
        </div>

        {/* Illustration */}
        <div className="animate-float" style={{width:'100%',maxWidth:'420px'}}>
          <DashboardIllustration />
        </div>
      </div>

      {/* ── Right panel – login form ───────────────────────── */}
      <div style={{
        flex:'0 0 400px',
        display:'flex',flexDirection:'column',
        alignItems:'center',justifyContent:'center',
        padding:'3rem 2.5rem',
        background:'white',
        minHeight:'100vh',
      }}>
        <div className="animate-fade-in-up" style={{width:'100%',maxWidth:'340px'}}>
          <h2 style={{fontSize:'1.5rem',fontWeight:800,color:'#0f1728',marginBottom:'0.4rem',letterSpacing:'-0.02em'}}>
            Welcome back
          </h2>
          <p style={{fontSize:'0.875rem',color:'#6b7280',marginBottom:'2rem'}}>Sign in to your ForecastIQ account</p>

          {error && (
            <div className="animate-scale-in" style={{
              display:'flex',alignItems:'flex-start',gap:'0.75rem',
              padding:'0.85rem 1rem',borderRadius:'10px',marginBottom:'1.25rem',
              background:'#fff1f2',border:'1px solid #fecdd3',
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2" style={{flexShrink:0,marginTop:'1px'}}>
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <p style={{fontSize:'0.875rem',color:'#be123c',lineHeight:1.5}}>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:'1.1rem'}}>
            <div>
              <label htmlFor="email" style={{display:'block',fontSize:'0.8125rem',fontWeight:600,color:'#374151',marginBottom:'0.45rem'}}>Email address</label>
              <input id="email" type="email" className="input" placeholder="you@company.com"
                value={email} onChange={e=>setEmail(e.target.value)} required/>
            </div>
            <div>
              <label htmlFor="password" style={{display:'block',fontSize:'0.8125rem',fontWeight:600,color:'#374151',marginBottom:'0.45rem'}}>Password</label>
              <input id="password" type="password" className="input" placeholder="••••••••"
                value={password} onChange={e=>setPassword(e.target.value)} required/>
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}
              style={{marginTop:'0.4rem',padding:'0.8rem',fontSize:'0.9375rem'}}>
              {loading
                ? <><span className="spin" style={{width:'18px',height:'18px',border:'2.5px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',display:'inline-block'}}/>Signing in…</>
                : 'Sign in →'}
            </button>
          </form>

          <hr className="divider" style={{marginTop:'2rem'}}/>
          <p style={{fontSize:'0.76rem',color:'#9ca3af',textAlign:'center',lineHeight:1.6}}>
            Protected by JWT authentication<br/>Role-based access control enforced
          </p>
        </div>
      </div>
    </div>
  );
}
