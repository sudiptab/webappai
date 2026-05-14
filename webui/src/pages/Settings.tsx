import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../api/axios';

type UserCreateForm = { email: string; password: string; role: string };
type User = { id: string; email: string; role: string };

const ROLES = ['VIEWER', 'ANALYST', 'ADMIN'] as const;

const ROLE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  ADMIN:   { bg: '#fef3c7', text: '#92400e', border: '#fde68a' },
  ANALYST: { bg: '#ede9fe', text: '#5b21b6', border: '#ddd6fe' },
  VIEWER:  { bg: '#e0f2fe', text: '#075985', border: '#bae6fd' },
};

function RoleBadge({ role }: { role: string }) {
  const c = ROLE_COLORS[role] || ROLE_COLORS.VIEWER;
  return (
    <span style={{
      padding: '0.2rem 0.7rem', borderRadius: '999px', fontSize: '0.72rem',
      fontWeight: 700, letterSpacing: '0.04em',
      background: c.bg, color: c.text, border: `1px solid ${c.border}`,
    }}>{role}</span>
  );
}

function Alert({ type, text }: { type: 'ok' | 'err'; text: string }) {
  return (
    <div className="animate-scale-in" style={{
      padding: '0.7rem 1rem', borderRadius: '9px', marginBottom: '1rem',
      background: type === 'ok' ? '#f0fdf4' : '#fff1f2',
      border: `1px solid ${type === 'ok' ? '#bbf7d0' : '#fecdd3'}`,
      fontSize: '0.8125rem', color: type === 'ok' ? '#15803d' : '#be123c', fontWeight: 500,
    }}>{text}</div>
  );
}

export default function Settings() {
  const [users, setUsers]           = useState<User[]>([]);
  const [loading, setLoading]       = useState(true);
  const [deleteMsg, setDeleteMsg]   = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [createMsg, setCreateMsg]   = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [editUser, setEditUser]     = useState<User | null>(null);
  const [editRole, setEditRole]     = useState('');
  const [editLoading, setEditLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<UserCreateForm>();

  const loadUsers = () => {
    setLoading(true);
    api.get('/settings/users')
      .then(r => setUsers(r.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(loadUsers, []);

  const createUser = async (data: UserCreateForm) => {
    setCreateMsg(null);
    try {
      await api.post('/settings/users', data);
      setCreateMsg({ type: 'ok', text: `User ${data.email} created successfully.` });
      reset();
      loadUsers();
    } catch (e: any) {
      setCreateMsg({ type: 'err', text: e.response?.data?.detail?.error || 'Failed to create user.' });
    }
  };

  const deleteUser = async (u: User) => {
    if (!confirm(`Delete user ${u.email}?`)) return;
    try {
      await api.delete(`/settings/users/${u.id}`);
      setDeleteMsg({ type: 'ok', text: `User ${u.email} deleted.` });
      loadUsers();
      setTimeout(() => setDeleteMsg(null), 4000);
    } catch (e: any) {
      setDeleteMsg({ type: 'err', text: e.response?.data?.detail?.error || 'Delete failed.' });
    }
  };

  const openEdit = (u: User) => { setEditUser(u); setEditRole(u.role); };
  const closeEdit = () => setEditUser(null);

  const saveEdit = async () => {
    if (!editUser) return;
    setEditLoading(true);
    try {
      await api.put(`/settings/users/${editUser.id}`, { role: editRole });
      setDeleteMsg({ type: 'ok', text: `Role for ${editUser.email} updated to ${editRole}.` });
      closeEdit();
      loadUsers();
      setTimeout(() => setDeleteMsg(null), 4000);
    } catch (e: any) {
      setDeleteMsg({ type: 'err', text: e.response?.data?.detail?.error || 'Update failed.' });
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <div>
      <div className="section-header animate-fade-in-up">
        <h1 className="section-title">User Management</h1>
        <p className="section-sub">Manage accounts and roles — Admin access only</p>
      </div>

      {/* ── LLM Info Banner ───────────────────────────────────────────────── */}
      <div className="animate-fade-in-up" style={{
        display: 'flex', alignItems: 'center', gap: '0.875rem',
        padding: '1rem 1.25rem', borderRadius: '12px', marginBottom: '1.5rem',
        background: '#f0fdf4', border: '1px solid #bbf7d0',
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>
        </svg>
        <div>
          <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#15803d', marginBottom: '0.15rem' }}>
            AI Analysis powered by local Ollama LLM
          </p>
          <p style={{ fontSize: '0.78rem', color: '#16a34a' }}>
            Model configuration is managed centrally in <code style={{ background: '#dcfce7', padding: '0 4px', borderRadius: '4px' }}>api/llm.py</code>. No API keys needed for local inference.
          </p>
        </div>
      </div>

      {/* ── Add New User Form ─────────────────────────────────────────────── */}
      <div className="card animate-fade-in-up" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '11px', background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
              <line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
            </svg>
          </div>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-heading)' }}>Add New User</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Create an account and assign a role</p>
          </div>
        </div>

        {createMsg && <Alert type={createMsg.type} text={createMsg.text} />}

        <form onSubmit={handleSubmit(createUser)}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '0.85rem', marginBottom: '1.1rem' }}>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-body)', display: 'block', marginBottom: '0.35rem' }}>Email</label>
              <input className="input" style={{ fontSize: '0.875rem' }} placeholder="user@company.com"
                {...register('email', { required: 'Required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })} />
              {errors.email && <p style={{ fontSize: '0.72rem', color: '#dc2626', marginTop: '0.25rem' }}>{errors.email.message}</p>}
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-body)', display: 'block', marginBottom: '0.35rem' }}>Password</label>
              <input className="input" type="password" style={{ fontSize: '0.875rem' }} placeholder="••••••••"
                {...register('password', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })} />
              {errors.password && <p style={{ fontSize: '0.72rem', color: '#dc2626', marginTop: '0.25rem' }}>{errors.password.message}</p>}
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-body)', display: 'block', marginBottom: '0.35rem' }}>Role</label>
              <select className="input" style={{ fontSize: '0.875rem', cursor: 'pointer' }} {...register('role', { required: true })}>
                {ROLES.map(r => <option key={r} value={r}>{r.charAt(0) + r.slice(1).toLowerCase()}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ fontSize: '0.8125rem' }} disabled={isSubmitting}>
            {isSubmitting
              ? <><span className="spin" style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block' }} />Creating…</>
              : '+ Create User'}
          </button>
        </form>
      </div>

      {/* ── Users Table ──────────────────────────────────────────────────── */}
      <div className="card animate-fade-in-up">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '11px', background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-heading)' }}>All Users</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{users.length} account{users.length !== 1 ? 's' : ''} registered</p>
          </div>
        </div>

        {deleteMsg && <Alert type={deleteMsg.type} text={deleteMsg.text} />}

        <div style={{ borderRadius: '10px', border: '1px solid var(--border)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead style={{ background: 'var(--bg-subtle)' }}>
              <tr>
                {['Email', 'Role', 'Actions'].map(h => (
                  <th key={h} style={{
                    padding: '0.65rem 1rem', textAlign: h === 'Actions' ? 'center' : 'left',
                    fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)',
                    textTransform: 'uppercase', letterSpacing: '0.07em', borderBottom: '1px solid var(--border)',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? [0, 1, 2].map(i => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.85rem 1rem' }}><div className="shimmer-bg" style={{ height: '13px', width: '60%', borderRadius: '6px' }} /></td>
                      <td style={{ padding: '0.85rem 1rem' }}><div className="shimmer-bg" style={{ height: '13px', width: '30%', borderRadius: '6px' }} /></td>
                      <td style={{ padding: '0.85rem 1rem' }}><div className="shimmer-bg" style={{ height: '13px', width: '40%', borderRadius: '6px', margin: '0 auto' }} /></td>
                    </tr>
                  ))
                : users.map(u => (
                    <tr key={u.id} className="table-row-hover" style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.85rem 1rem', color: 'var(--text-heading)', fontWeight: 500 }}>{u.email}</td>
                      <td style={{ padding: '0.85rem 1rem' }}><RoleBadge role={u.role} /></td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <button onClick={() => openEdit(u)} className="btn btn-secondary"
                            style={{ padding: '0.3rem 0.85rem', fontSize: '0.78rem', borderRadius: '7px' }}>
                            ✏ Edit Role
                          </button>
                          <button onClick={() => deleteUser(u)} className="btn btn-danger"
                            style={{ padding: '0.3rem 0.85rem', fontSize: '0.78rem', borderRadius: '7px' }}>
                            🗑 Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Edit Role Modal ───────────────────────────────────────────────── */}
      {editUser && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15,23,40,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999,
        }} onClick={closeEdit}>
          <div style={{
            background: 'white', borderRadius: '16px', padding: '2rem',
            width: '360px', boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
          }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-heading)', marginBottom: '0.35rem' }}>Edit Role</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{editUser.email}</p>

            <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-body)', display: 'block', marginBottom: '0.5rem' }}>New Role</label>
            <select className="input" value={editRole} onChange={e => setEditRole(e.target.value)} style={{ marginBottom: '1.25rem', cursor: 'pointer' }}>
              {ROLES.map(r => <option key={r} value={r}>{r.charAt(0) + r.slice(1).toLowerCase()}</option>)}
            </select>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-primary" onClick={saveEdit} disabled={editLoading} style={{ flex: 1 }}>
                {editLoading ? 'Saving…' : 'Save Changes'}
              </button>
              <button className="btn btn-secondary" onClick={closeEdit} style={{ flex: 1 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
