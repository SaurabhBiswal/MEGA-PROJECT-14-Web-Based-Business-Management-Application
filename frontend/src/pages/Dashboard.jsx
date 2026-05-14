import { useState, useEffect } from 'react';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';

export default function Dashboard() {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const [u, s, r] = await Promise.all([
          api.getUsers(),
          api.getSubmissions(),
          api.getRecords(),
        ]);
        setStats({
          users: u.count,
          submissions: s.count,
          records: r.count,
          open: r.data.filter(x => x.status === 'open').length,
          newInquiries: s.data.filter(x => x.status === 'new').length,
          activeUsers: u.data.filter(x => x.status === 'active').length,
        });
        // Build activity feed from latest items across all collections
        const items = [
          ...u.data.slice(0, 3).map(x => ({ text: `New user registered: ${x.name}`, time: x.createdAt, color: '#4f8ef7' })),
          ...s.data.slice(0, 3).map(x => ({ text: `Inquiry from ${x.fullName}: "${x.subject}"`, time: x.createdAt, color: '#7c5cfc' })),
          ...r.data.slice(0, 3).map(x => ({ text: `Record "${x.title}" – ${x.status}`, time: x.createdAt, color: '#22c55e' })),
        ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 8);
        setActivity(items);
      } catch {
        toast('Failed to load dashboard data', 'error');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <Spinner />;

  const cards = [
    { icon: '👥', label: 'Total Users', value: stats?.users || 0, sub: `${stats?.activeUsers || 0} active` },
    { icon: '📋', label: 'Inquiries', value: stats?.submissions || 0, sub: `${stats?.newInquiries || 0} new` },
    { icon: '📁', label: 'Records', value: stats?.records || 0, sub: `${stats?.open || 0} open` },
    { icon: '✅', label: 'Completed', value: (stats?.records || 0) - (stats?.open || 0), sub: 'records done' },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <h2>Dashboard Overview</h2>
        <p>Welcome back — here's what's happening in your business today.</p>
      </div>

      <div className="stats-grid">
        {cards.map(c => (
          <div key={c.label} className="stat-card">
            <div className="stat-icon">{c.icon}</div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
            <div className="stat-change">↑ {c.sub}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <span className="card-title">📡 Recent Activity</span>
          </div>
          {activity.length === 0 ? (
            <div className="empty-state"><div className="icon">🌿</div><p>No activity yet. Start by adding users or records.</p></div>
          ) : (
            activity.map((a, i) => (
              <div key={i} className="activity-item">
                <div className="activity-dot" style={{ background: a.color }} />
                <div>
                  <div className="activity-text">{a.text}</div>
                  <div className="activity-time">{new Date(a.time).toLocaleString()}</div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">🔥 Quick Stats</span></div>
          {[
            { label: 'Active Users', val: stats?.activeUsers || 0, total: stats?.users || 0, color: '#4f8ef7' },
            { label: 'New Inquiries', val: stats?.newInquiries || 0, total: stats?.submissions || 0, color: '#7c5cfc' },
            { label: 'Open Records', val: stats?.open || 0, total: stats?.records || 0, color: '#f59e0b' },
          ].map(s => (
            <div key={s.label} style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <span>{s.label}</span><span style={{ color: s.color, fontWeight: 700 }}>{s.val}/{s.total}</span>
              </div>
              <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${s.total ? (s.val / s.total) * 100 : 0}%`, background: s.color, borderRadius: 3, transition: '0.5s ease' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
