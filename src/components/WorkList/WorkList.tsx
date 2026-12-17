import { useMemo, useState } from 'react';
import type { Person, WorkItem } from '../../types/work';
import { bucketWorkItems } from '../../utils/triage';
import { ChevronDownIcon } from '../icons/Icons';
import styles from './WorkList.module.css';
import { WorkRow } from './WorkRow';

const INITIAL_SECTION_LIMIT = 25;
const LOAD_MORE_STEP = 30;
const OVERLOADED_THRESHOLD = 100;

interface WorkListProps {
  items: WorkItem[];
  totalDatasetItems: number;
  today: string;
  peopleByInitials: ReadonlyMap<string, Person>;
  selectedJobId: string | null;
  onSelectJob: (item: WorkItem, triggerEl: HTMLButtonElement) => void;
  attentionOnly: boolean;
  onToggleAttentionOnly: () => void;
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
  isExpanded: boolean;
  onToggleExpand: () => void;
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
  isExpanded,
  onToggleExpand,
}: WorkSectionProps) {
  const [limitState, setLimitState] = useState<{ itemCount: number; limit: number }>({
    itemCount: items.length,
    limit: INITIAL_SECTION_LIMIT,
  });

  const effectiveLimit =
    limitState.itemCount === items.length ? limitState.limit : INITIAL_SECTION_LIMIT;

  if (items.length === 0) return null;

  const visibleItems = items.slice(0, effectiveLimit);
  const remainingCount = items.length - visibleItems.length;

  return (
    <section
      className={`${styles.section} ${isAttention ? styles.sectionAttention : ''}`}
      aria-label={title}
    >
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

      {isExpanded && (
        <div className={styles.sectionBody}>
          <div className={styles.columnHeader} aria-hidden="true">
            <span>Job</span>
            <span>Status</span>
            <span className={styles.columnHeaderPriority}>Priority</span>
            <span>Owners</span>
            <span className={styles.columnHeaderRight}>Due</span>
          </div>
          <ul className={styles.list}>
            {visibleItems.map((item) => (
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

          {remainingCount > 0 && (
            <div className={styles.loadMoreBar}>
              <span>
                Showing {visibleItems.length} of {items.length} in this group
              </span>
              <div className={styles.loadMoreActions}>
                <button
                  type="button"
                  className={styles.loadMoreButton}
                  onClick={() =>
                    setLimitState({
                      itemCount: items.length,
                      limit: effectiveLimit + LOAD_MORE_STEP,
                    })
                  }
                >
                  Show {Math.min(LOAD_MORE_STEP, remainingCount)} more
                </button>
                <button
                  type="button"
                  className={styles.loadMoreButton}
                  onClick={() =>
                    setLimitState({ itemCount: items.length, limit: items.length })
                  }
                >
                  Show all ({items.length})
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function WorkList({
  items,
  totalDatasetItems,
  today,
  peopleByInitials,
  selectedJobId,
  onSelectJob,
  attentionOnly,
  onToggleAttentionOnly,
}: WorkListProps) {
  const [showAttention, setShowAttention] = useState(true);
  const [showUpcoming, setShowUpcoming] = useState(true);
  const [showCompleted, setShowCompleted] = useState(false);

  const buckets = useMemo(() => bucketWorkItems(items, today), [items, today]);

  const isOverloaded = totalDatasetItems > OVERLOADED_THRESHOLD;
  const isFocusingAttention = isOverloaded && attentionOnly && buckets.attention.length > 0;

  if (items.length === 0) return null;

  return (
    <div className={styles.sections}>
      {isOverloaded && (
        <div className={styles.overloadBanner} role="status">
          <span>
            <strong>High-volume mode ({totalDatasetItems} jobs):</strong> Ordered by urgency with
            progressive sections so overdue and blocked work stays clear.
          </span>
          {buckets.attention.length > 0 && (
            <button
              type="button"
              className={`${styles.overloadToggle} ${
                isFocusingAttention ? styles.overloadToggleActive : ''
              }`}
              aria-pressed={isFocusingAttention}
              onClick={onToggleAttentionOnly}
            >
              {isFocusingAttention
                ? 'Show all buckets'
                : `Focus attention only (${buckets.attention.length})`}
            </button>
          )}
        </div>
      )}

      <WorkSection
        title="Needs attention now"
        subtitle="Overdue, blocked, due today, or urgent"
        items={buckets.attention}
        today={today}
        peopleByInitials={peopleByInitials}
        selectedJobId={selectedJobId}
        onSelectJob={onSelectJob}
        isAttention
        isExpanded={showAttention}
        onToggleExpand={() => setShowAttention((prev) => !prev)}
      />

      {!isFocusingAttention && (
        <>
          <WorkSection
            title="Active & upcoming"
            subtitle="In motion or scheduled ahead"
            items={buckets.upcoming}
            today={today}
            peopleByInitials={peopleByInitials}
            selectedJobId={selectedJobId}
            onSelectJob={onSelectJob}
            isExpanded={showUpcoming}
            onToggleExpand={() => setShowUpcoming((prev) => !prev)}
          />

          <WorkSection
            title="Completed"
            subtitle={
              showCompleted ? 'Shown for reference' : 'Collapsed to keep focus on active work'
            }
            items={buckets.completed}
            today={today}
            peopleByInitials={peopleByInitials}
            selectedJobId={selectedJobId}
            onSelectJob={onSelectJob}
            isExpanded={showCompleted}
            onToggleExpand={() => setShowCompleted((prev) => !prev)}
          />
        </>
      )}
    </div>
  );
}
