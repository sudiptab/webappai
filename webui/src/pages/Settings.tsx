import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../api/axios';

type UserCreateForm = { email: string; password: string; role: string; };

function SectionCard({ title, sub, icon, children }: { title:string; sub:string; icon:React.ReactNode; children:React.ReactNode }) {
  return (
    <div className="card animate-fade-in-up" style={{marginBottom:'1.5rem'}}>
      <div style={{display:'flex',alignItems:'center',gap:'0.75rem',marginBottom:'1.5rem',paddingBottom:'1.25rem',borderBottom:'1px solid var(--border)'}}>
        <div style={{width:'40px',height:'40px',borderRadius:'11px',background:'#eef2ff',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>{icon}</div>
        <div>
          <h2 style={{fontSize:'1rem',fontWeight:700,color:'var(--text-heading)'}}>{title}</h2>
          <p style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>{sub}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

export default function Settings() {
  /* ── LLM settings ─────────────────────────────────────── */
  const [provider, setProvider]     = useState<string>('');
  const [llmLoading, setLlmLoading] = useState(true);
  const [llmSaving, setLlmSaving]   = useState(false);
  const [llmMsg, setLlmMsg]         = useState<{type:'ok'|'err';text:string}|null>(null);

  useEffect(()=>{
    api.get('/settings/llm').then(r=>{ setProvider(r.data.data.provider); }).finally(()=>setLlmLoading(false));
  },[]);

  const saveLlm = async () => {
    setLlmSaving(true); setLlmMsg(null);
    try {
      await api.put('/settings/llm', { provider });
      setLlmMsg({ type:'ok', text:`LLM provider switched to ${provider}.` });
    } catch (e:any) {
      setLlmMsg({ type:'err', text: e.response?.data?.detail?.error || 'Failed to update.' });
    } finally { setLlmSaving(false); }
  };

  /* ── User management ──────────────────────────────────── */
  const [users, setUsers]       = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [deleteMsg, setDeleteMsg] = useState('');
  const { register, handleSubmit, reset, formState:{errors,isSubmitting} } = useForm<UserCreateForm>();
  const [createMsg, setCreateMsg] = useState<{type:'ok'|'err';text:string}|null>(null);

  const loadUsers = () => {
    setUsersLoading(true);
    api.get('/settings/users').then(r=>setUsers(r.data.data||[])).finally(()=>setUsersLoading(false));
  };
  useEffect(loadUsers, []);

  const createUser = async (data: UserCreateForm) => {
    setCreateMsg(null);
    try {
      await api.post('/settings/users', data);
      setCreateMsg({ type:'ok', text:`User ${data.email} created.` });
      reset(); loadUsers();
    } catch (e:any) {
      setCreateMsg({ type:'err', text: e.response?.data?.detail?.error || 'Failed to create user.' });
    }
  };

  const deleteUser = async (id: string, email: string) => {
    if (!confirm(`Delete user ${email}?`)) return;
    try {
      await api.delete(`/settings/users/${id}`);
      setDeleteMsg(`User ${email} deleted.`);
      loadUsers();
      setTimeout(()=>setDeleteMsg(''), 3000);
    } catch (e:any) {
      setDeleteMsg(e.response?.data?.detail?.error || 'Delete failed.');
    }
  };

  const roleBadge: Record<string,string> = { ADMIN:'badge badge-admin', ANALYST:'badge badge-analyst', VIEWER:'badge badge-viewer' };

  return (
    <div>
      <div className="section-header animate-fade-in-up">
        <h1 className="section-title">Settings</h1>
        <p className="section-sub">System configuration — Admin access only</p>
      </div>

      {/* ── LLM Provider ─────────────────────────────────── */}
      <SectionCard
        title="LLM Provider"
        sub="Switch between OpenAI GPT-4 and Google Gemini for AI analysis"
        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6v6l4 2"/></svg>}
      >
        {llmMsg && (
          <div className="animate-scale-in" style={{display:'flex',alignItems:'center',gap:'0.65rem',padding:'0.75rem 1rem',borderRadius:'10px',marginBottom:'1.25rem',background:llmMsg.type==='ok'?'#f0fdf4':'#fff1f2',border:`1px solid ${llmMsg.type==='ok'?'#bbf7d0':'#fecdd3'}`}}>
            <p style={{fontSize:'0.875rem',color:llmMsg.type==='ok'?'#15803d':'#be123c',fontWeight:500}}>{llmMsg.text}</p>
          </div>
        )}

        {llmLoading ? (
          <div style={{display:'flex',gap:'1rem'}}>
            {[0,1].map(i=><div key={i} className="shimmer-bg" style={{height:'88px',flex:1,borderRadius:'12px'}}/>)}
          </div>
        ) : (
          <div style={{display:'flex',gap:'1rem',marginBottom:'1.25rem',flexWrap:'wrap'}}>
            {['openai','gemini'].map(p=>(
              <div key={p} onClick={()=>setProvider(p)} style={{
                flex:'1',minWidth:'180px',padding:'1.1rem 1.25rem',borderRadius:'12px',cursor:'pointer',
                border:`2px solid ${provider===p?'#6366f1':'var(--border)'}`,
                background: provider===p ? '#eef2ff' : 'var(--bg-subtle)',
                transition:'all 0.18s',
              }}>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'0.4rem'}}>
                  <span style={{fontWeight:700,color:'var(--text-heading)',fontSize:'0.9375rem',textTransform:'capitalize'}}>{p}</span>
                  <div style={{width:'18px',height:'18px',borderRadius:'50%',border:`2px solid ${provider===p?'#6366f1':'#d1d5db'}`,background:provider===p?'#6366f1':'transparent',display:'flex',alignItems:'center',justifyContent:'center'}}>
                    {provider===p && <div style={{width:'7px',height:'7px',borderRadius:'50%',background:'white'}}/>}
                  </div>
                </div>
                <p style={{fontSize:'0.78rem',color:'var(--text-muted)'}}>
                  {p==='openai' ? 'GPT-4o-mini via OpenAI API' : 'Gemini 2.5 Flash via Google API'}
                </p>
              </div>
            ))}
          </div>
        )}

        <div style={{display:'flex',gap:'0.75rem',alignItems:'center'}}>
          <button className="btn btn-primary" onClick={saveLlm} disabled={llmSaving||llmLoading}>
            {llmSaving ? <><span className="spin" style={{width:'14px',height:'14px',border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',display:'inline-block'}}/>Saving…</> : 'Save Provider'}
          </button>
          <p style={{fontSize:'0.78rem',color:'var(--text-muted)'}}>Set <code style={{background:'#f1f5f9',padding:'0.1em 0.4em',borderRadius:'4px',fontSize:'0.82em'}}>LLM_PROVIDER</code> in api/.env to persist across restarts.</p>
        </div>
      </SectionCard>

      {/* ── User Management ──────────────────────────────── */}
      <SectionCard
        title="User Management"
        sub="Create and manage user accounts with role-based access"
        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
      >
        {/* Create user form */}
        <div style={{padding:'1.1rem',borderRadius:'12px',background:'var(--bg-subtle)',border:'1px solid var(--border)',marginBottom:'1.5rem'}}>
          <p style={{fontSize:'0.85rem',fontWeight:700,color:'var(--text-heading)',marginBottom:'1rem'}}>Add New User</p>
          {createMsg && (
            <div className="animate-scale-in" style={{display:'flex',alignItems:'center',gap:'0.65rem',padding:'0.7rem 0.9rem',borderRadius:'8px',marginBottom:'1rem',background:createMsg.type==='ok'?'#f0fdf4':'#fff1f2',border:`1px solid ${createMsg.type==='ok'?'#bbf7d0':'#fecdd3'}`}}>
              <p style={{fontSize:'0.8125rem',color:createMsg.type==='ok'?'#15803d':'#be123c',fontWeight:500}}>{createMsg.text}</p>
            </div>
          )}
          <form onSubmit={handleSubmit(createUser)}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:'0.85rem',marginBottom:'1rem'}}>
              <div>
                <label style={{fontSize:'0.78rem',fontWeight:600,color:'var(--text-body)',display:'block',marginBottom:'0.35rem'}}>Email</label>
                <input className="input" style={{fontSize:'0.875rem'}} placeholder="user@company.com" {...register('email',{required:'Required'})}/>
                {errors.email && <p style={{fontSize:'0.72rem',color:'#dc2626',marginTop:'0.25rem'}}>{errors.email.message}</p>}
              </div>
              <div>
                <label style={{fontSize:'0.78rem',fontWeight:600,color:'var(--text-body)',display:'block',marginBottom:'0.35rem'}}>Password</label>
                <input className="input" type="password" style={{fontSize:'0.875rem'}} placeholder="••••••••" {...register('password',{required:'Required',minLength:{value:6,message:'Min 6 chars'}})}/>
                {errors.password && <p style={{fontSize:'0.72rem',color:'#dc2626',marginTop:'0.25rem'}}>{errors.password.message}</p>}
              </div>
              <div>
                <label style={{fontSize:'0.78rem',fontWeight:600,color:'var(--text-body)',display:'block',marginBottom:'0.35rem'}}>Role</label>
                <select className="input" style={{fontSize:'0.875rem',appearance:'none',cursor:'pointer'}} {...register('role',{required:'Required'})}>
                  <option value="VIEWER">Viewer</option>
                  <option value="ANALYST">Analyst</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{fontSize:'0.8125rem'}} disabled={isSubmitting}>
              {isSubmitting ? 'Creating…' : '+ Create User'}
            </button>
          </form>
        </div>

        {/* Users table */}
        {deleteMsg && <div style={{padding:'0.7rem 1rem',borderRadius:'8px',background:'#f0fdf4',border:'1px solid #bbf7d0',marginBottom:'1rem',fontSize:'0.8125rem',color:'#15803d'}}>{deleteMsg}</div>}
        <div style={{borderRadius:'10px',border:'1px solid var(--border)',overflow:'hidden'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:'0.875rem'}}>
            <thead style={{background:'var(--bg-subtle)'}}>
              <tr>
                {['Email','Role','Actions'].map(h=>(
                  <th key={h} style={{padding:'0.65rem 1rem',textAlign: h==='Actions'?'center':'left',fontSize:'0.72rem',fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.07em',borderBottom:'1px solid var(--border)'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {usersLoading ? (
                [0,1,2].map(i=>(
                  <tr key={i} style={{borderBottom:'1px solid var(--border)'}}>
                    <td style={{padding:'0.85rem 1rem'}}><div className="shimmer-bg" style={{height:'13px',width:'60%',borderRadius:'6px'}}/></td>
                    <td style={{padding:'0.85rem 1rem'}}><div className="shimmer-bg" style={{height:'13px',width:'30%',borderRadius:'6px'}}/></td>
                    <td style={{padding:'0.85rem 1rem'}}><div className="shimmer-bg" style={{height:'13px',width:'40%',borderRadius:'6px',margin:'0 auto'}}/></td>
                  </tr>
                ))
              ) : users.map(u=>(
                <tr key={u.id} className="table-row-hover" style={{borderBottom:'1px solid var(--border)'}}>
                  <td style={{padding:'0.85rem 1rem',color:'var(--text-heading)',fontWeight:500}}>{u.email}</td>
                  <td style={{padding:'0.85rem 1rem'}}><span className={roleBadge[u.role]||'badge badge-viewer'}>{u.role}</span></td>
                  <td style={{padding:'0.85rem 1rem',textAlign:'center'}}>
                    <button onClick={()=>deleteUser(u.id,u.email)} className="btn btn-danger"
                      style={{padding:'0.3rem 0.85rem',fontSize:'0.78rem',borderRadius:'7px',gap:'0.3rem'}}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
