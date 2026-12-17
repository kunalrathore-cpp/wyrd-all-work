import type { Person, WorkItem } from '../../types/work';
import { getRelativeDue, isOverdue } from '../../utils/triage';
import { PriorityTag, StatusBadge } from '../StatusBadge';
import styles from './WorkList.module.css';

interface WorkRowProps {
  item: WorkItem;
  today: string;
  peopleByInitials: ReadonlyMap<string, Person>;
}

export function WorkRow({ item, today, peopleByInitials }: WorkRowProps) {
  const isDone = item.status === 'done';
  const overdue = isOverdue(item, today);
  const dueInfo = getRelativeDue(item, today);
  const brandAlreadyInTitle = item.title.toLowerCase().includes(item.brand.toLowerCase());

  return (
    <li
      className={`${styles.row} ${overdue ? styles.rowOverdue : ''} ${
        isDone ? styles.rowDone : ''
      }`}
    >
      <div className={styles.mainCell}>
        <div className={styles.jobTitle}>{item.title}</div>
        <div className={styles.metaLine}>
          <span>{item.client}</span>
          {!brandAlreadyInTitle && (
            <>
              <span className={styles.metaDot} aria-hidden="true">
                ·
              </span>
              <span>{item.brand}</span>
            </>
          )}
          <span className={styles.metaDot} aria-hidden="true">
            ·
          </span>
          <span>{item.type}</span>
          <span className={styles.metaDot} aria-hidden="true">
            ·
          </span>
          <span className={styles.monoId}>{item.id}</span>
        </div>
      </div>

      <div className={styles.statusCell}>
        <StatusBadge status={item.status} />
        <span className={styles.priorityMobileInline}>
          <PriorityTag priority={item.priority} isDone={isDone} />
        </span>
      </div>

      <div className={styles.priorityDesktopOnly}>
        <PriorityTag priority={item.priority} isDone={isDone} />
      </div>

      <div className={styles.ownersCell}>
        {item.owners.map((initials) => {
          const person = peopleByInitials.get(initials);
          const label = person ? `${person.name} (${person.role})` : initials;
          return (
            <span key={initials} className={styles.ownerChip} title={label}>
              {initials}
            </span>
          );
        })}
      </div>

      <div className={styles.dueCell}>
        <span className={`${styles.duePrimary} ${styles[`due_${dueInfo.tone}`]}`}>
          {dueInfo.label}
        </span>
        {(dueInfo.tone === 'overdue' || dueInfo.tone === 'today' || dueInfo.tone === 'soon') && (
          <span className={styles.dueDateSub}>{dueInfo.shortDate}</span>
        )}
      </div>
    </li>
  );
}
