import type { TriageFilterKey, TriageSummary } from '../../utils/triage';
import styles from './TriageStrip.module.css';

interface TriageStripProps {
  summary: TriageSummary;
  activeFilter: TriageFilterKey;
  onSelectFilter: (filter: TriageFilterKey) => void;
}

interface StripCardDef {
  id: TriageFilterKey;
  label: string;
  count: number;
  hint: string;
  accentClass?: string;
  countClass?: string;
}

export function TriageStrip({
  summary,
  activeFilter,
  onSelectFilter,
}: TriageStripProps) {
  const cards: StripCardDef[] = [
    {
      id: 'overdue',
      label: 'Overdue',
      count: summary.overdue,
      hint: summary.overdue > 0 ? 'Past due date' : 'None late',
      accentClass: summary.overdue > 0 ? styles.cardDanger : undefined,
      countClass: summary.overdue > 0 ? styles.countDanger : undefined,
    },
    {
      id: 'blocked',
      label: 'Blocked',
      count: summary.blocked,
      hint: summary.blocked > 0 ? 'Needs unblocking' : 'Clear',
      accentClass: summary.blocked > 0 ? styles.cardDanger : undefined,
      countClass: summary.blocked > 0 ? styles.countDanger : undefined,
    },
    {
      id: 'due_today',
      label: 'Due today',
      count: summary.dueToday,
      hint: summary.dueToday > 0 ? 'Due before EOD' : 'None due today',
      accentClass: summary.dueToday > 0 ? styles.cardGold : undefined,
    },
    {
      id: 'client_review',
      label: 'Client review',
      count: summary.clientReview,
      hint:
        summary.overdueClientReview > 0
          ? `${summary.overdueClientReview} overdue`
          : 'Awaiting sign-off',
      accentClass: summary.clientReview > 0 ? styles.cardReview : undefined,
      countClass: summary.clientReview > 0 ? styles.countReview : undefined,
    },
    {
      id: 'all',
      label: 'All active',
      count: summary.activeTotal,
      hint: `${summary.done} completed`,
    },
  ];

  return (
    <section className={styles.strip} aria-label="10 AM triage summary">
      {cards.map((card) => {
        const isActive = activeFilter === card.id;
        return (
          <button
            key={card.id}
            type="button"
            className={`${styles.card} ${card.accentClass ?? ''} ${
              isActive ? styles.cardActive : ''
            }`}
            aria-pressed={isActive}
            onClick={() =>
              onSelectFilter(isActive && card.id !== 'all' ? 'all' : card.id)
            }
          >
            <span className={styles.label}>{card.label}</span>
            <div className={styles.valueRow}>
              <span className={`${styles.count} ${card.countClass ?? ''}`}>
                {card.count}
              </span>
              <span className={styles.hint}>{card.hint}</span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
