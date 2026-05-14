import { useState, useEffect } from 'react';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';

const EMPTY = { name: '', email: '', phone: '', company: '', role: 'client', status: 'active' };

export default function Users() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (filterRole) params.set('role', filterRole);
      if (filterStatus) params.set('status', filterStatus);
      const qs = params.toString() ? `?${params}` : '';
      const res = await api.getUsers(qs);
      setUsers(res.data);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [search, filterRole, filterStatus]);

  function openAdd() { setForm(EMPTY); setEditId(null); setModal('form'); }
  function openEdit(u) { setForm({ name: u.name, email: u.email, phone: u.phone || '', company: u.company || '', role: u.role, status: u.status }); setEditId(u._id); setModal('form'); }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await api.updateUser(editId, form);
        toast('User updated successfully', 'success');
      } else {
        await api.createUser(form);
        toast('User added successfully', 'success');
      }
      setModal(null);
      load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function remove(id, name) {
    if (!confirm(`Delete user "${name}"?`)) return;
    try {
      await api.deleteUser(id);
      toast('User deleted', 'success');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="page">
      <div className="page-header">
        <h2>👥 Users</h2>
        <p>Manage your business contacts, clients, and partners.</p>
      </div>

      <div className="filter-row">
        <div className="search-bar">
          <span>🔍</span>
          <input placeholder="Search by name, email or company…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 140 }} value={filterRole} onChange={e => setFilterRole(e.target.value)}>
          <option value="">All Roles</option>
          {['client','partner','vendor','admin'].map(r => <option key={r}>{r}</option>)}
        </select>
        <select className="form-select" style={{ width: 140 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {['active','inactive','pending'].map(s => <option key={s}>{s}</option>)}
        </select>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add User</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <Spinner /> : users.length === 0 ? (
          <div className="empty-state"><div className="icon">👤</div><p>No users found.</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead><tr>
                <th>Name</th><th>Email</th><th>Phone</th><th>Company</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td>{u.company || '—'}</td>
                    <td><Badge value={u.role} /></td>
                    <td><Badge value={u.status} /></td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="action-row">
                        <button className="btn-icon btn-sm" onClick={() => openEdit(u)} title="Edit">✏️</button>
                        <button className="btn-icon btn-sm" onClick={() => remove(u._id, u.name)} title="Delete" style={{ color: 'var(--danger)' }}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal === 'form' && (
        <Modal title={editId ? 'Edit User' : 'Add New User'} onClose={() => setModal(null)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" required value={form.name} onChange={e => f('name', e.target.value)} placeholder="John Doe" />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input className="form-input" type="email" required value={form.email} onChange={e => f('email', e.target.value)} placeholder="john@example.com" />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={form.phone} onChange={e => f('phone', e.target.value)} placeholder="+91 9876543210" />
              </div>
              <div className="form-group">
                <label className="form-label">Company</label>
                <input className="form-input" value={form.company} onChange={e => f('company', e.target.value)} placeholder="Acme Corp" />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-select" value={form.role} onChange={e => f('role', e.target.value)}>
                  {['client','partner','vendor','admin'].map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => f('status', e.target.value)}>
                  {['active','inactive','pending'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editId ? 'Update User' : 'Add User'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
