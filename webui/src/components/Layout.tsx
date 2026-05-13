import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { role, logout } = useAuth();
  const navigate = useNavigate();

  const roleBadgeClass =
    role === 'ADMIN' ? 'badge badge-admin' :
    role === 'ANALYST' ? 'badge badge-analyst' : 'badge badge-viewer';

  return (
    <div style={{minHeight:'100vh',display:'flex',flexDirection:'column',background:'var(--bg-page)'}}>

      {/* ── Navbar ──────────────────────────────────────────── */}
      <header style={{
        position:'sticky', top:0, zIndex:50,
        background:'rgba(255,255,255,0.88)',
        backdropFilter:'blur(20px)',
        WebkitBackdropFilter:'blur(20px)',
        borderBottom:'1px solid var(--border)',
        boxShadow:'0 1px 4px rgba(99,102,241,0.06)',
      }}>
        <div style={{
          maxWidth:'1280px',margin:'0 auto',
          display:'flex',alignItems:'center',justifyContent:'space-between',
          padding:'0 2rem',height:'64px',
        }}>
          {/* Brand */}
          <div style={{display:'flex',alignItems:'center',gap:'0.75rem'}}>
            <div style={{
              width:'36px',height:'36px',borderRadius:'10px',
              background:'linear-gradient(135deg,#6366f1,#4f46e5)',
              display:'flex',alignItems:'center',justifyContent:'center',
              boxShadow:'0 4px 12px rgba(99,102,241,0.3)',
            }}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <span style={{fontWeight:800,fontSize:'1.05rem',color:'#0f1728',letterSpacing:'-0.02em'}}>ForecastIQ</span>
          </div>

          {/* Nav */}
          <nav style={{display:'flex',alignItems:'center',gap:'0.25rem'}}>
            {[
              {to:'/',label:'Dashboard',end:true},
              {to:'/forecasts',label:'History',end:false},
              ...((role==='ADMIN'||role==='ANALYST') ? [{to:'/forecasts/new',label:'Entry',end:false}] : []),
              ...(role==='ADMIN' ? [{to:'/settings',label:'Settings',end:false}] : []),
            ].map(link=>(
              <NavLink key={link.to} to={link.to} end={link.end}
                className={({isActive})=>`nav-link${isActive?' active':''}`}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* User strip */}
          <div style={{display:'flex',alignItems:'center',gap:'0.75rem'}}>
            <span className={roleBadgeClass}>{role}</span>
            <button className="btn btn-ghost" style={{gap:'0.4rem',padding:'0.45rem 0.9rem',fontSize:'0.8125rem'}}
              onClick={()=>{ logout(); navigate('/login'); }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* ── Page content ─────────────────────────────────────── */}
      <main style={{flex:1,maxWidth:'1280px',width:'100%',margin:'0 auto',padding:'2.5rem 2rem'}}>
        <Outlet />
      </main>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer style={{
        borderTop:'1px solid var(--border)',
        padding:'1.1rem 2rem',
        textAlign:'center',
        fontSize:'0.75rem',
        color:'var(--text-dim)',
        background:'white',
      }}>
        ForecastIQ · CPG Demand Intelligence Platform · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
