import { CheckCircleIcon, SearchIcon } from '../icons/Icons';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  variant: 'workspace_empty' | 'filtered_empty';
  activeFilterCount: number;
  onResetFilters: () => void;
  onRestoreNormalData: () => void;
}

export function EmptyState({
  variant,
  activeFilterCount,
  onResetFilters,
  onRestoreNormalData,
}: EmptyStateProps) {
  const isWorkspaceEmpty = variant === 'workspace_empty';

  return (
    <section className={styles.emptyCard} aria-label="Empty work queue">
      <span className={styles.iconRing} aria-hidden="true">
        {isWorkspaceEmpty ? (
          <CheckCircleIcon width={18} height={18} />
        ) : (
          <SearchIcon width={18} height={18} />
        )}
      </span>

      <h2 className={styles.title}>
        {isWorkspaceEmpty ? 'No work items in workspace' : 'No jobs match these filters'}
      </h2>

      <p className={styles.description}>
        {isWorkspaceEmpty
          ? 'The studio queue is currently empty. Switch back to the live dataset or add new production items to begin 10:00 AM triage.'
          : `${activeFilterCount} active ${
              activeFilterCount === 1 ? 'filter narrowed' : 'filters narrowed'
            } the list to zero matching jobs. Clear filters to return to the full queue.`}
      </p>

      {isWorkspaceEmpty ? (
        <button
          type="button"
          className={styles.actionButton}
          onClick={onRestoreNormalData}
        >
          Load normal data (50)
        </button>
      ) : (
        <button
          type="button"
          className={styles.actionButton}
          onClick={onResetFilters}
        >
          Reset all filters
        </button>
      )}
    </section>
  );
}
