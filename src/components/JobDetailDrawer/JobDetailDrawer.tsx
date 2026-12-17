import { useEffect, useRef } from 'react';
import type { Person, WorkItem } from '../../types/work';
import { formatIsoFull } from '../../utils/date';
import { getRelativeDue, isOverdue } from '../../utils/triage';
import { getProductionScope } from '../../utils/workMeta';
import { CloseIcon } from '../icons/Icons';
import { PriorityTag, StatusBadge } from '../StatusBadge';
import styles from './JobDetailDrawer.module.css';

interface JobDetailDrawerProps {
  item: WorkItem | null;
  today: string;
  peopleByInitials: ReadonlyMap<string, Person>;
  onClose: () => void;
  onFilterByClient: (client: string) => void;
  onFilterByOwner: (initials: string) => void;
}

function getDiagnosticSummary(item: WorkItem, today: string): {
  text: string;
  tone: 'danger' | 'gold' | 'neutral';
} {
  const dueInfo = getRelativeDue(item, today);
  const overdue = isOverdue(item, today);

  if (item.status === 'done') {
    return {
      text: `Completed · Originally due ${formatIsoFull(item.due)}.`,
      tone: 'neutral',
    };
  }
  if (overdue && item.status === 'blocked') {
    return {
      text: `Critical blocker: ${dueInfo.label} (${formatIsoFull(item.due)}) and currently blocked. Needs immediate unblocking.`,
      tone: 'danger',
    };
  }
  if (overdue && item.status === 'client_review') {
    return {
      text: `Client follow-up needed: ${dueInfo.label} while awaiting client sign-off.`,
      tone: 'danger',
    };
  }
  if (overdue) {
    return {
      text: `Running behind schedule (${dueInfo.label}, due ${formatIsoFull(item.due)}).`,
      tone: 'danger',
    };
  }
  if (item.status === 'blocked') {
    return {
      text: `Blocked internally before its ${formatIsoFull(item.due)} deadline. Unblock to keep timeline safe.`,
      tone: 'danger',
    };
  }
  if (dueInfo.tone === 'today') {
    return {
      text: `Due today (${formatIsoFull(item.due)}). Confirm delivery readiness with owners.`,
      tone: 'gold',
    };
  }
  return {
    text: `Scheduled for ${formatIsoFull(item.due)} (${dueInfo.label}).`,
    tone: 'neutral',
  };
}

export function JobDetailDrawer({
  item,
  today,
  peopleByInitials,
  onClose,
  onFilterByClient,
  onFilterByOwner,
}: JobDetailDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!item) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const dueInfo = getRelativeDue(item, today);
  const diagnostic = getDiagnosticSummary(item, today);
  const stage = getProductionScope(item.type);

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <aside
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-drawer-title"
      >
        <div className={styles.header}>
          <span className={styles.idBadge}>{item.id}</span>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close job details"
          >
            <CloseIcon />
          </button>
        </div>

        <div className={styles.body}>
          <div>
            <div className={styles.statusRow}>
              <StatusBadge status={item.status} />
              <PriorityTag priority={item.priority} isDone={item.status === 'done'} />
            </div>
            <h2 id="job-drawer-title" className={styles.title}>
              {item.title}
            </h2>
          </div>

          <div
            className={`${styles.callout} ${
              diagnostic.tone === 'danger'
                ? styles.calloutDanger
                : diagnostic.tone === 'gold'
                  ? styles.calloutGold
                  : ''
            }`}
          >
            {diagnostic.text}
          </div>

          <div className={styles.metaGrid}>
            <div>
              <p className={styles.metaLabel}>Client</p>
              <p className={styles.metaValue}>{item.client}</p>
              <button
                type="button"
                className={styles.inlineAction}
                onClick={() => {
                  onFilterByClient(item.client);
                  onClose();
                }}
              >
                Filter this client
              </button>
            </div>

            <div>
              <p className={styles.metaLabel}>Brand</p>
              <p className={styles.metaValue}>{item.brand}</p>
            </div>

            <div>
              <p className={styles.metaLabel}>Deliverable Type</p>
              <p className={styles.metaValue}>
                {item.type} · {stage}
              </p>
            </div>

            <div>
              <p className={styles.metaLabel}>Due Date</p>
              <p className={styles.metaValue}>
                {formatIsoFull(item.due)} ({dueInfo.label})
              </p>
            </div>
          </div>

          <div>
            <h3 className={styles.sectionHeading}>Assigned Owners</h3>
            <div className={styles.ownersList}>
              {item.owners.map((initials) => {
                const person = peopleByInitials.get(initials);
                return (
                  <div key={initials} className={styles.ownerCard}>
                    <div className={styles.ownerIdentity}>
                      <span className={styles.avatar} aria-hidden="true">
                        {initials}
                      </span>
                      <div>
                        <div className={styles.ownerName}>
                          {person?.name ?? initials}
                        </div>
                        <div className={styles.ownerRole}>
                          {person?.role ?? 'Studio member'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.filterOwnerBtn}
                      onClick={() => {
                        onFilterByOwner(initials);
                        onClose();
                      }}
                    >
                      View queue
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
