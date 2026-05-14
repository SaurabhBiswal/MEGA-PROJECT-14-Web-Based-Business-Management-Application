import { useState, useEffect } from 'react';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';

const EMPTY = { fullName: '', email: '', subject: '', message: '', category: 'general' };

export default function Submissions() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [success, setSuccess] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set('status', filterStatus);
      if (filterCat) params.set('category', filterCat);
      const qs = params.toString() ? `?${params}` : '';
      const res = await api.getSubmissions(qs);
      setItems(res.data);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [filterStatus, filterCat]);

  async function submitForm(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.createSubmission(form);
      toast(res.message, 'success');
      setSuccess(true);
      setForm(EMPTY);
      setTimeout(() => { setSuccess(false); setModal(null); load(); }, 2000);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id, status) {
    try {
      await api.updateSubmission(id, { status });
      toast('Status updated', 'success');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function remove(id) {
    if (!confirm('Delete this inquiry?')) return;
    try {
      await api.deleteSubmission(id);
      toast('Inquiry deleted', 'success');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="page">
      <div className="page-header">
        <h2>📬 Inquiries</h2>
        <p>Customer inquiries and form submissions from the contact form.</p>
      </div>

      <div className="filter-row">
        <select className="form-select" style={{ width: 150 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {['new','in-progress','resolved','closed'].map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="form-select" style={{ width: 150 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="">All Categories</option>
          {['general','support','sales','partnership','feedback'].map(c => <option key={c}>{c}</option>)}
        </select>
        <div style={{ flex: 1 }} />
        <button className="btn btn-primary btn-sm" onClick={() => { setForm(EMPTY); setSuccess(false); setModal('form'); }}>
          + New Inquiry
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <Spinner /> : items.length === 0 ? (
          <div className="empty-state"><div className="icon">📭</div><p>No inquiries found.</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead><tr>
                <th>Name</th><th>Email</th><th>Subject</th><th>Category</th><th>Status</th><th>Date</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {items.map(item => (
                  <tr key={item._id}>
                    <td>{item.fullName}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{item.email}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.subject}</td>
                    <td><Badge value={item.category} /></td>
                    <td>
                      <select
                        className="form-select"
                        style={{ padding: '4px 8px', fontSize: '0.78rem', width: 130 }}
                        value={item.status}
                        onChange={e => updateStatus(item._id, e.target.value)}
                      >
                        {['new','in-progress','resolved','closed'].map(s => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="action-row">
                        <button className="btn-icon btn-sm" onClick={() => setViewItem(item)} title="View">👁️</button>
                        <button className="btn-icon btn-sm" onClick={() => remove(item._id)} title="Delete" style={{ color: 'var(--danger)' }}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Inquiry Form */}
      {modal === 'form' && (
        <Modal title="Submit New Inquiry" onClose={() => setModal(null)}>
          {success ? (
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎉</div>
              <div style={{ color: 'var(--success)', fontWeight: 700, fontSize: '1.1rem' }}>Submitted Successfully!</div>
              <div style={{ color: 'var(--text-muted)', marginTop: 8, fontSize: '0.85rem' }}>We'll get back to you soon.</div>
            </div>
          ) : (
            <form onSubmit={submitForm}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" required value={form.fullName} onChange={e => f('fullName', e.target.value)} placeholder="Your name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" type="email" required value={form.email} onChange={e => f('email', e.target.value)} placeholder="your@email.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={form.category} onChange={e => f('category', e.target.value)}>
                    {['general','support','sales','partnership','feedback'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Subject *</label>
                  <input className="form-input" required value={form.subject} onChange={e => f('subject', e.target.value)} placeholder="Brief subject line" />
                </div>
                <div className="form-group full">
                  <label className="form-label">Message *</label>
                  <textarea className="form-textarea" required value={form.message} onChange={e => f('message', e.target.value)} placeholder="Describe your inquiry…" />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Submitting…' : 'Submit Inquiry'}</button>
              </div>
            </form>
          )}
        </Modal>
      )}

      {/* View Modal */}
      {viewItem && (
        <Modal title="Inquiry Details" onClose={() => setViewItem(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              ['Name', viewItem.fullName],
              ['Email', viewItem.email],
              ['Subject', viewItem.subject],
              ['Category', <Badge key="c" value={viewItem.category} />],
              ['Status', <Badge key="s" value={viewItem.status} />],
              ['Submitted', new Date(viewItem.createdAt).toLocaleString()],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 12 }}>
                <span style={{ width: 90, color: 'var(--text-muted)', fontSize: '0.8rem', paddingTop: 2 }}>{k}</span>
                <span style={{ color: 'var(--text-primary)', fontSize: '0.875rem' }}>{v}</span>
              </div>
            ))}
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 6 }}>Message</div>
              <div style={{ background: 'var(--bg-secondary)', borderRadius: 10, padding: '12px 14px', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                {viewItem.message}
              </div>
            </div>
          </div>
          <div className="modal-actions">
            <button className="btn btn-secondary" onClick={() => setViewItem(null)}>Close</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
