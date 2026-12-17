import { useMemo, useState } from 'react';
import type { Person, WorkItem } from '../../types/work';
import { bucketWorkItems } from '../../utils/triage';
import { ChevronDownIcon } from '../icons/Icons';
import styles from './WorkList.module.css';
import { WorkRow } from './WorkRow';

interface WorkListProps {
  items: WorkItem[];
  today: string;
  peopleByInitials: ReadonlyMap<string, Person>;
  selectedJobId: string | null;
  onSelectJob: (item: WorkItem, triggerEl: HTMLButtonElement) => void;
}

interface WorkSectionProps {
  title: string;
  subtitle: string;
  items: WorkItem[];
  today: string;
  peopleByInitials: ReadonlyMap<string, Person>;
  selectedJobId: string | null;
  onSelectJob: (item: WorkItem, triggerEl: HTMLButtonElement) => void;
  isAttention?: boolean;
  collapsible?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

function WorkSection({
  title,
  subtitle,
  items,
  today,
  peopleByInitials,
  selectedJobId,
  onSelectJob,
  isAttention = false,
  collapsible = false,
  isExpanded = true,
  onToggleExpand,
}: WorkSectionProps) {
  if (items.length === 0) return null;

  return (
    <section
      className={`${styles.section} ${isAttention ? styles.sectionAttention : ''}`}
      aria-label={title}
    >
      {collapsible ? (
        <button
          type="button"
          className={`${styles.sectionHeaderButton} ${
            isExpanded ? styles.sectionHeaderButtonOpen : ''
          }`}
          aria-expanded={isExpanded}
          onClick={onToggleExpand}
        >
          <div className={styles.sectionTitleGroup}>
            <h2 className={styles.sectionTitle}>{title}</h2>
            <span className={styles.sectionSubtitle}>{subtitle}</span>
          </div>
          <span className={styles.sectionCount}>
            <span>{items.length}</span>
            <ChevronDownIcon
              className={`${styles.chevron} ${isExpanded ? styles.chevronOpen : ''}`}
            />
          </span>
        </button>
      ) : (
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleGroup}>
            <h2 className={styles.sectionTitle}>{title}</h2>
            <span className={styles.sectionSubtitle}>{subtitle}</span>
          </div>
          <span className={styles.sectionCount}>{items.length}</span>
        </div>
      )}

      {isExpanded && (
        <>
          <div className={styles.columnHeader} aria-hidden="true">
            <span>Job</span>
            <span>Status</span>
            <span>Priority</span>
            <span>Owners</span>
            <span className={styles.columnHeaderRight}>Due</span>
          </div>
          <ul className={styles.list}>
            {items.map((item) => (
              <WorkRow
                key={item.id}
                item={item}
                today={today}
                peopleByInitials={peopleByInitials}
                isSelected={selectedJobId === item.id}
                onSelect={onSelectJob}
              />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function WorkList({
  items,
  today,
  peopleByInitials,
  selectedJobId,
  onSelectJob,
}: WorkListProps) {
  const [showCompleted, setShowCompleted] = useState(false);

  const buckets = useMemo(() => bucketWorkItems(items, today), [items, today]);

  if (items.length === 0) {
    return (
      <div className={styles.emptyNotice}>
        No jobs in this view. Try adjusting or clearing your active filters.
      </div>
    );
  }

  return (
    <div className={styles.sections}>
      <WorkSection
        title="Needs attention now"
        subtitle="Overdue, blocked, due today, or urgent"
        items={buckets.attention}
        today={today}
        peopleByInitials={peopleByInitials}
        selectedJobId={selectedJobId}
        onSelectJob={onSelectJob}
        isAttention
      />

      <WorkSection
        title="Active & upcoming"
        subtitle="In motion or scheduled ahead"
        items={buckets.upcoming}
        today={today}
        peopleByInitials={peopleByInitials}
        selectedJobId={selectedJobId}
        onSelectJob={onSelectJob}
      />

      <WorkSection
        title="Completed"
        subtitle={showCompleted ? 'Shown for reference' : 'Collapsed to keep focus on active work'}
        items={buckets.completed}
        today={today}
        peopleByInitials={peopleByInitials}
        selectedJobId={selectedJobId}
        onSelectJob={onSelectJob}
        collapsible
        isExpanded={showCompleted}
        onToggleExpand={() => setShowCompleted((prev) => !prev)}
      />
    </div>
  );
}
