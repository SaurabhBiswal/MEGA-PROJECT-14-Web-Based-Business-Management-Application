const MAP = {
  active:      'badge-success',
  inactive:    'badge-neutral',
  pending:     'badge-warning',
  new:         'badge-accent',
  'in-progress':'badge-warning',
  resolved:    'badge-success',
  closed:      'badge-neutral',
  open:        'badge-accent',
  completed:   'badge-success',
  archived:    'badge-neutral',
  client:      'badge-accent',
  partner:     'badge-purple',
  vendor:      'badge-info',
  admin:       'badge-danger',
  low:         'badge-success',
  medium:      'badge-warning',
  high:        'badge-danger',
  critical:    'badge-danger',
  general:     'badge-neutral',
  support:     'badge-accent',
  sales:       'badge-purple',
  partnership: 'badge-info',
  feedback:    'badge-warning',
  project:     'badge-accent',
  contract:    'badge-purple',
  invoice:     'badge-info',
  report:      'badge-warning',
};

export default function Badge({ value }) {
  const cls = MAP[value] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{value}</span>;
}
