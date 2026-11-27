import Link from 'next/link';
import { getCrmReferrals } from '@/lib/data';
import { CrmPageHeader, FilterBar, TableCard, StatusBadge } from '@/components/CrmUI';
import { ClickableRow } from '@/components/ClickableRow';
import { Icon } from '@/components/Icons';
import { REFERRAL_STATUSES } from '@/lib/domain';
import { formatDate } from '@/lib/format';

/** Board stages group the sixteen domain statuses into the steps staff actually think in. */
const STAGES: { label: string; tone: string; statuses: string[] }[] = [
  { label: 'New', tone: 'var(--navy-600)', statuses: ['NEW', 'ACKNOWLEDGED'] },
  { label: 'Triage', tone: '#d19a42', statuses: ['TRIAGE', 'AWAITING_INFORMATION'] },
  { label: 'Assessment', tone: 'var(--teal-500)', statuses: ['ASSESSMENT_BOOKED', 'ASSESSING', 'ELIGIBLE'] },
  { label: 'Offer', tone: '#8a6bc2', statuses: ['OFFER_MADE', 'OFFER_ACCEPTED', 'WAITLISTED'] },
  { label: 'Moving in', tone: 'var(--success)', statuses: ['MOVING_IN', 'PLACED'] },
  { label: 'Closed', tone: 'var(--subtle)', statuses: ['DECLINED', 'WITHDRAWN', 'SIGNPOSTED', 'CLOSED'] }
];

const label = (status: string) => status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, ' ');

export default async function ReferralsPage(props: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await props.searchParams;
  const board = view === 'board';
  const referrals = await getCrmReferrals();
  const open = referrals.filter((referral) => !STAGES[5].statuses.includes(referral.status)).length;
  return <div className="crm-page">
    <CrmPageHeader eyebrow="Pipeline" title="Referrals" intro={`Triage, assess, and keep the next step visible. ${open} open of ${referrals.length}.`} action="New referral" actionHref="/crm/referrals/new" />
    <div className="filter-bar" style={{ justifyContent: 'space-between' }}>
      <div className="view-toggle" role="group" aria-label="Referral view">
        <Link href="/crm/referrals" aria-current={!board ? 'true' : undefined}><Icon name="list" size={15} /> List</Link>
        <Link href="/crm/referrals?view=board" aria-current={board ? 'true' : undefined}><Icon name="columns" size={15} /> Board</Link>
      </div>
    </div>
    {board
      ? <div className="pipeline-board" aria-label="Referral pipeline board">
        {STAGES.map((stage) => {
          const items = referrals.filter((referral) => stage.statuses.includes(referral.status));
          return <section className="pipeline-column" key={stage.label} style={{ '--col-tone': stage.tone } as React.CSSProperties} aria-label={`${stage.label}: ${items.length}`}>
            <div className="pipeline-column-head"><strong>{stage.label}</strong><span>{items.length}</span></div>
            <div className="pipeline-cards">
              {items.length ? items.map((referral) => <Link className="pipeline-card" key={referral.id} href={`/crm/referrals/${referral.id}`}>
                <span className="pipeline-card-ref">{referral.reference}</span>
                <strong>{referral.personName}</strong>
                <span className="pipeline-card-meta"><span>{referral.service.title}</span><span>{formatDate(referral.createdAt)}</span></span>
                <span><StatusBadge status={referral.status} /></span>
              </Link>) : <p className="pipeline-empty">Nothing here</p>}
            </div>
          </section>;
        })}
      </div>
      : <>
        <FilterBar placeholder="Search by reference, name, or organisation"><select data-filter-status className="crm-button crm-button-secondary" defaultValue="ALL" aria-label="Referral status"><option value="ALL">All statuses</option>{REFERRAL_STATUSES.map((status) => <option key={status} value={status}>{label(status)}</option>)}</select></FilterBar>
        <TableCard title="All referrals" count={`${referrals.length} records`}><table className="crm-table"><thead><tr><th>Reference</th><th>Person</th><th>Referrer</th><th>Service</th><th>Assigned to</th><th>Received</th><th>Status</th></tr></thead><tbody>{referrals.map((referral) => <ClickableRow key={referral.id} href={`/crm/referrals/${referral.id}`}><td><Link href={`/crm/referrals/${referral.id}`}><strong>{referral.reference}</strong></Link></td><td>{referral.personName}</td><td>{referral.referrerOrganisation ?? referral.referrerName}</td><td>{referral.service.title}</td><td>{('assignments' in referral ? referral.assignments?.[0]?.user?.name : undefined) ?? 'Unassigned'}</td><td>{formatDate(referral.createdAt)}</td><td><StatusBadge status={referral.status} /></td></ClickableRow>)}</tbody></table></TableCard>
      </>}
  </div>;
}
