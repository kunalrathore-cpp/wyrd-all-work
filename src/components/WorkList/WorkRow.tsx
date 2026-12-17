import type { Person, WorkItem } from '../../types/work';
import { getRelativeDue, isOverdue } from '../../utils/triage';
import { PriorityTag, StatusBadge } from '../StatusBadge';
import styles from './WorkList.module.css';

interface WorkRowProps {
  item: WorkItem;
  today: string;
  peopleByInitials: ReadonlyMap<string, Person>;
  isSelected: boolean;
  onSelect: (item: WorkItem, triggerEl: HTMLButtonElement) => void;
}

export function WorkRow({
  item,
  today,
  peopleByInitials,
  isSelected,
  onSelect,
}: WorkRowProps) {
  const isDone = item.status === 'done';
  const overdue = isOverdue(item, today);
  const dueInfo = getRelativeDue(item, today);
  const brandAlreadyInTitle = item.title.toLowerCase().includes(item.brand.toLowerCase());

  return (
    <li className={styles.rowItem}>
      <button
        type="button"
        className={`${styles.row} ${overdue ? styles.rowOverdue : ''} ${
          isDone ? styles.rowDone : ''
        } ${isSelected ? styles.rowSelected : ''}`}
        aria-haspopup="dialog"
        aria-expanded={isSelected}
        onClick={(event) => onSelect(item, event.currentTarget)}
      >
        <span className={styles.mainCell}>
          <span className={styles.jobTitle}>{item.title}</span>
          <span className={styles.metaLine}>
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
          </span>
        </span>

        <span className={styles.statusCell}>
          <StatusBadge status={item.status} />
          <span className={styles.priorityMobileInline}>
            <PriorityTag priority={item.priority} isDone={isDone} />
          </span>
        </span>

        <span className={styles.priorityDesktopOnly}>
          <PriorityTag priority={item.priority} isDone={isDone} />
        </span>

        <span className={styles.ownersCell}>
          {item.owners.map((initials) => {
            const person = peopleByInitials.get(initials);
            const label = person ? `${person.name} (${person.role})` : initials;
            return (
              <span key={initials} className={styles.ownerChip} title={label}>
                {initials}
              </span>
            );
          })}
        </span>

        <span className={styles.dueCell}>
          <span className={`${styles.duePrimary} ${styles[`due_${dueInfo.tone}`]}`}>
            {dueInfo.label}
          </span>
          {(dueInfo.tone === 'overdue' || dueInfo.tone === 'today' || dueInfo.tone === 'soon') && (
            <span className={styles.dueDateSub}>{dueInfo.shortDate}</span>
          )}
        </span>
      </button>
    </li>
  );
}
