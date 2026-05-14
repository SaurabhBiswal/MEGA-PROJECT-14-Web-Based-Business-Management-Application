import { useState, useEffect } from 'react';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';

const EMPTY = { title: '', description: '', type: 'other', priority: 'medium', status: 'open', assignedTo: '', dueDate: '', tags: '' };

export default function Records() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterPriority, setFilterPriority] = useState('');

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set('status', filterStatus);
      if (filterType) params.set('type', filterType);
      if (filterPriority) params.set('priority', filterPriority);
      const qs = params.toString() ? `?${params}` : '';
      const res = await api.getRecords(qs);
      setItems(res.data);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [filterStatus, filterType, filterPriority]);

  function openAdd() {
    setForm(EMPTY); setEditId(null); setModal('form');
  }
  function openEdit(r) {
    setForm({
      title: r.title, description: r.description || '', type: r.type,
      priority: r.priority, status: r.status, assignedTo: r.assignedTo || '',
      dueDate: r.dueDate ? r.dueDate.split('T')[0] : '',
      tags: (r.tags || []).join(', '),
    });
    setEditId(r._id);
    setModal('form');
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [] };
      if (!payload.dueDate) delete payload.dueDate;
      if (editId) {
        await api.updateRecord(editId, payload);
        toast('Record updated', 'success');
      } else {
        await api.createRecord(payload);
        toast('Record created', 'success');
      }
      setModal(null);
      load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function remove(id, title) {
    if (!confirm(`Delete record "${title}"?`)) return;
    try {
      await api.deleteRecord(id);
      toast('Record deleted', 'success');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const priorityClass = { low: 'priority-low', medium: 'priority-medium', high: 'priority-high', critical: 'priority-critical' };

  return (
    <div className="page">
      <div className="page-header">
        <h2>📁 Records</h2>
        <p>Manage projects, contracts, invoices and all application records.</p>
      </div>

      <div className="filter-row">
        <select className="form-select" style={{ width: 140 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {['open','in-progress','completed','archived'].map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="form-select" style={{ width: 140 }} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          {['project','contract','invoice','report','other'].map(t => <option key={t}>{t}</option>)}
        </select>
        <select className="form-select" style={{ width: 150 }} value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="">All Priorities</option>
          {['low','medium','high','critical'].map(p => <option key={p}>{p}</option>)}
        </select>
        <div style={{ flex: 1 }} />
        <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add Record</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <Spinner /> : items.length === 0 ? (
          <div className="empty-state"><div className="icon">📂</div><p>No records found.</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead><tr>
                <th>Title</th><th>Type</th><th>Priority</th><th>Status</th><th>Assigned To</th><th>Due Date</th><th>Tags</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {items.map(r => (
                  <tr key={r._id}>
                    <td>{r.title}</td>
                    <td><Badge value={r.type} /></td>
                    <td><span className={priorityClass[r.priority]} style={{ fontWeight: 600, fontSize: '0.8rem' }}>● {r.priority}</span></td>
                    <td><Badge value={r.status} /></td>
                    <td>{r.assignedTo || '—'}</td>
                    <td>{r.dueDate ? new Date(r.dueDate).toLocaleDateString() : '—'}</td>
                    <td>
                      {(r.tags || []).slice(0, 2).map(t => (
                        <span key={t} style={{ background: 'var(--border)', color: 'var(--text-secondary)', borderRadius: 6, padding: '2px 8px', fontSize: '0.72rem', marginRight: 4 }}>{t}</span>
                      ))}
                    </td>
                    <td>
                      <div className="action-row">
                        <button className="btn-icon btn-sm" onClick={() => openEdit(r)} title="Edit">✏️</button>
                        <button className="btn-icon btn-sm" onClick={() => remove(r._id, r.title)} title="Delete" style={{ color: 'var(--danger)' }}>🗑️</button>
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
        <Modal title={editId ? 'Edit Record' : 'Add New Record'} onClose={() => setModal(null)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <div className="form-group full">
                <label className="form-label">Title *</label>
                <input className="form-input" required value={form.title} onChange={e => f('title', e.target.value)} placeholder="Record title" />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" value={form.type} onChange={e => f('type', e.target.value)}>
                  {['project','contract','invoice','report','other'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-select" value={form.priority} onChange={e => f('priority', e.target.value)}>
                  {['low','medium','high','critical'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => f('status', e.target.value)}>
                  {['open','in-progress','completed','archived'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Assigned To</label>
                <input className="form-input" value={form.assignedTo} onChange={e => f('assignedTo', e.target.value)} placeholder="Person or team" />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input className="form-input" type="date" value={form.dueDate} onChange={e => f('dueDate', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma separated)</label>
                <input className="form-input" value={form.tags} onChange={e => f('tags', e.target.value)} placeholder="frontend, react, urgent" />
              </div>
              <div className="form-group full">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={form.description} onChange={e => f('description', e.target.value)} placeholder="Optional description…" />
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editId ? 'Update Record' : 'Add Record'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
