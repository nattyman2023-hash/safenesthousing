import Link from 'next/link';
import { getCrmOperationsBoard, getDashboardData } from '@/lib/data';
import { CrmPageHeader, EmptyState, MetricCard, StatusBadge, TableCard } from '@/components/CrmUI';
import { buildDashboardMetrics, CALENDAR_ENTRY_KIND_LABELS } from '@/lib/dashboard-domain';
import { formatDate, formatDateTime } from '@/lib/format';
import { getCurrentUser } from '@/lib/auth';
import { Icon, type IconName } from '@/components/Icons';

const QUICK_ACTIONS: { label: string; href: string; icon: IconName }[] = [
  { label: 'New referral', href: '/crm/referrals/new', icon: 'clipboard' },
  { label: 'Add client', href: '/crm/clients#new', icon: 'user' },
  { label: 'Create task', href: '/crm/tasks#new', icon: 'check' },
  { label: 'Log incident', href: '/crm/incidents#new', icon: 'alert' },
  { label: 'Book appointment', href: '/crm/appointments#new', icon: 'calendar' },
  { label: 'Referral board', href: '/crm/referrals?view=board', icon: 'columns' }
];

/** Greeting by the organisation's local hour, not the server's UTC clock. */
function greeting(now: Date) {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/London' }).format(now));
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

export default async function CrmDashboardPage() {
  const [board, data, user] = await Promise.all([getCrmOperationsBoard(), getDashboardData(), getCurrentUser()]);
  const metrics = board ? buildDashboardMetrics({
    tasks: board.tasks,
    appointments: board.appointments,
    maintenance: board.maintenance,
    concerns: board.concerns,
    complaints: board.complaints,
    compliance: board.compliance,
    attention: board.attention
  }) : [];
  const today = new Date();
  return <div className="crm-page">
    <CrmPageHeader
      eyebrow={`${greeting(today)}${user?.name ? `, ${user.name.split(' ')[0]}` : ''} · ${today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/London' })}`}
      title="Operations dashboard"
      intro="Open work, the week's diary, and the safeguarding escalations that need a decision today."
      action="New referral"
      actionHref="/crm/referrals/new"
    />
    <nav className="quick-actions" aria-label="Quick actions">{QUICK_ACTIONS.map((action) => <Link className="quick-action" href={action.href} key={action.href}><span className="quick-action-icon"><Icon name={action.icon} size={14} /></span>{action.label}</Link>)}</nav>
    {board ? <div className="metric-grid">
      {metrics.map((metric) => <Link className="metric-link" href={metric.href} key={metric.key}>
        <MetricCard label={metric.label} value={metric.value} detail={metric.detail} tone={metric.tone} icon={metric.icon} />
      </Link>)}
    </div> : <EmptyState title="Live figures unavailable" message="The operational data could not be loaded. Public pages and record lookups are unaffected." />}
    <div className="dashboard-grid">
      <TableCard title="Needs attention" count={board ? `${board.attention.total} people` : undefined}>
        {board ? (board.attentionRows.length ? <table className="crm-table"><thead><tr><th>Person</th><th>Severity</th><th>Why</th><th>Contact due</th><th>Open work</th><th>Open</th></tr></thead><tbody>
          {board.attentionRows.slice(0, 6).map((row) => <tr key={row.clientId}>
            <td><strong>{row.restricted ? 'Restricted record' : row.label}</strong></td>
            <td><StatusBadge status={row.severity} /></td>
            <td>{row.reasons.join(' · ')}</td>
            <td>{row.contactDueAt ? formatDate(row.contactDueAt) : row.safeWellDueAt ? formatDate(row.safeWellDueAt) : 'Not scheduled'}</td>
            <td>{row.openTasks}{row.overdueTasks ? ` (${row.overdueTasks} overdue)` : ''}</td>
            <td><Link href={`/crm/clients/${row.clientId}`}>Open client</Link></td>
          </tr>)}
        </tbody></table> : <EmptyState title="Everyone is in step" message="No service user is behind on planned contact or Safe and Well checks." />) : <EmptyState title="Attention list unavailable" message="The live attention list could not be loaded, so nothing is being claimed about who is up to date." />}
      </TableCard>
      <section className="table-card">
        <div className="table-card-header"><h2>This week <span>{board ? board.calendarSummary.total : '—'}</span></h2><Link href="/crm/calendar">Open calendar <span>→</span></Link></div>
        <div className="panel-list">
          {board ? (board.calendarEntries.length ? board.calendarEntries.slice(0, 6).map((entry) => <div className="panel-list-item" key={entry.id}>
            <strong>{entry.title}</strong>
            <span className="timeline-meta">{CALENDAR_ENTRY_KIND_LABELS[entry.kind]} · {entry.allDay ? 'All day' : formatDateTime(entry.startsAt)} · {entry.status.replace(/_/g, ' ').toLowerCase()}</span>
          </div>) : <p className="calendar-empty">Nothing is scheduled for this week.</p>) : <p className="calendar-empty">The diary could not be loaded.</p>}
        </div>
      </section>
    </div>
    <div className="crm-panels">
      <section className="crm-panel">
        <div className="panel-header"><h2>Referrals needing action</h2><Link href="/crm/referrals">Open referrals →</Link></div>
        <div className="panel-list">
          {data.referralsNeedingAction?.length ? data.referralsNeedingAction.slice(0, 5).map((referral) => <div className="panel-list-item" key={referral.id}>
            <strong><Link href={`/crm/referrals/${referral.id}`}>{referral.reference}</Link> · {referral.personName}</strong>
            <span className="timeline-meta">{referral.service?.title ?? 'Service not set'} · {referral.status.replace(/_/g, ' ').toLowerCase()} · {referral.followUpDate ? `Follow up ${formatDate(referral.followUpDate)}` : 'No follow-up date'}</span>
          </div>) : <p className="calendar-empty">No referrals are waiting for a first action.</p>}
        </div>
      </section>
      <section className="crm-panel">
        <div className="panel-header"><h2>Escalations</h2><Link href="/crm/reports">Reports →</Link></div>
        <div className="panel-list">
          {board ? <>
            <div className="panel-list-item"><strong>{board.maintenance.breached} repairs past target</strong><span className="timeline-meta">{board.maintenance.safetyRisks} with a safety risk · {board.maintenance.open} open</span></div>
            <div className="panel-list-item"><strong>{board.concerns.open} open concerns</strong><span className="timeline-meta">{board.concerns.overdue} past the response window</span></div>
            <div className="panel-list-item"><strong>{board.complaints.acknowledgementOverdue} complaints awaiting acknowledgement</strong><span className="timeline-meta">{board.complaints.responseOverdue} past the response deadline</span></div>
            <div className="panel-list-item"><strong>{board.compliance.overdue} compliance obligations overdue</strong><span className="timeline-meta">{board.compliance.complianceRate}% of obligations are in date</span></div>
          </> : <p className="calendar-empty">Escalation figures could not be loaded, so no counts are being shown.</p>}
        </div>
      </section>
      <section className="crm-panel">
        <div className="panel-header"><h2>Next open tasks</h2><Link href="/crm/tasks">View all →</Link></div>
        <div className="panel-list">
          {data.tasks?.length ? data.tasks.map((task) => <div className="panel-list-item" key={task.id}>
            <strong>{task.title}</strong>
            <span className="timeline-meta">{task.dueAt ? `Due ${formatDate(task.dueAt)}` : 'No due date'} · {(task.priority ?? 'not set').replace(/_/g, ' ').toLowerCase()} · {(task.status ?? 'unknown').replace(/_/g, ' ').toLowerCase()}</span>
          </div>) : <p className="calendar-empty">No open tasks are waiting.</p>}
        </div>
      </section>
    </div>
  </div>;
}
