import { useEffect, useRef } from 'react';
import type { WorkPriority, WorkStatus } from '../../types/work';
import type { ActiveFilterChip, OwnerWorkload, WorkFilters } from '../../utils/filters';
import { CloseIcon, SearchIcon } from '../icons/Icons';
import styles from './FilterBar.module.css';

interface FilterBarProps {
  filters: WorkFilters;
  onPatchFilters: (patch: Partial<WorkFilters>) => void;
  ownerWorkloads: OwnerWorkload[];
  activeChips: ActiveFilterChip[];
  onClearAll: () => void;
}

export function FilterBar({
  filters,
  onPatchFilters,
  ownerWorkloads,
  activeChips,
  onClearAll,
}: FilterBarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }
      event.preventDefault();
      searchInputRef.current?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section className={styles.wrapper} aria-label="Filter jobs">
      <div className={styles.controlsRow}>
        <div className={styles.searchBox}>
          <SearchIcon className={styles.searchIcon} />
          <label htmlFor="job-search" className="sr-only">
            Search jobs by title, ID, client, brand, type, or owner
          </label>
          <input
            ref={searchInputRef}
            id="job-search"
            type="search"
            className={styles.searchInput}
            placeholder="Search job, ID, client, or owner…"
            value={filters.search}
            onChange={(event) => onPatchFilters({ search: event.target.value })}
          />
          {filters.search ? (
            <button
              type="button"
              className={styles.clearSearch}
              onClick={() => onPatchFilters({ search: '' })}
              aria-label="Clear search"
            >
              <CloseIcon width={14} height={14} />
            </button>
          ) : (
            <span className={styles.shortcutHint} aria-hidden="true">
              /
            </span>
          )}
        </div>

        <div className={styles.selectGroup}>
          <label htmlFor="filter-priority" className="sr-only">
            Filter by priority
          </label>
          <select
            id="filter-priority"
            className={styles.select}
            value={filters.priority}
            onChange={(event) =>
              onPatchFilters({ priority: event.target.value as WorkPriority | 'all' })
            }
          >
            <option value="all">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>

          <label htmlFor="filter-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="filter-status"
            className={styles.select}
            value={filters.status}
            onChange={(event) =>
              onPatchFilters({ status: event.target.value as WorkStatus | 'all' })
            }
          >
            <option value="all">All statuses</option>
            <option value="blocked">Blocked</option>
            <option value="client_review">Client review</option>
            <option value="in_progress">In progress</option>
            <option value="todo">To do</option>
            <option value="done">Done</option>
          </select>

          <button
            type="button"
            className={`${styles.toggleButton} ${
              filters.hideDone ? styles.toggleButtonActive : ''
            }`}
            aria-pressed={filters.hideDone}
            onClick={() => onPatchFilters({ hideDone: !filters.hideDone })}
          >
            Hide done
          </button>
        </div>
      </div>

      <div className={styles.ownerStrip} role="group" aria-label="Filter by owner workload">
        <span className={styles.ownerStripLabel}>Team load</span>
        <button
          type="button"
          className={`${styles.ownerPill} ${filters.owner === null ? styles.ownerPillActive : ''}`}
          aria-pressed={filters.owner === null}
          onClick={() => onPatchFilters({ owner: null })}
        >
          <span>Everyone</span>
        </button>

        {ownerWorkloads.map(({ person, activeCount, attentionCount }) => {
          const isSelected = filters.owner === person.initials;
          const firstName = person.name.split(' ')[0] ?? person.name;
          const tooltipText =
            attentionCount > 0
              ? `${person.name} (${person.role}) — ${activeCount} active jobs, ${attentionCount} overdue or blocked`
              : `${person.name} (${person.role}) — ${activeCount} active jobs`;

          return (
            <button
              key={person.initials}
              type="button"
              className={`${styles.ownerPill} ${isSelected ? styles.ownerPillActive : ''}`}
              aria-pressed={isSelected}
              title={tooltipText}
              onClick={() =>
                onPatchFilters({ owner: isSelected ? null : person.initials })
              }
            >
              <span className={styles.ownerInitials}>{person.initials}</span>
              <span>{firstName}</span>
              <span className="sr-only">
                {` (${person.name}, ${person.role})`}
              </span>
              <span className={styles.ownerLoad}>{activeCount}</span>
              <span className="sr-only">active</span>
              {attentionCount > 0 && (
                <>
                  <span className={styles.ownerRisk}>{attentionCount}!</span>
                  <span className="sr-only">overdue or blocked</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {activeChips.length > 0 && (
        <div className={styles.chipsRow} aria-label="Active filters">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className={styles.activeChip}
              onClick={chip.onRemove}
              aria-label={`Remove filter ${chip.label}`}
            >
              <span>{chip.label}</span>
              <CloseIcon width={12} height={12} />
            </button>
          ))}
          <button type="button" className={styles.clearAllButton} onClick={onClearAll}>
            Clear all
          </button>
        </div>
      )}
    </section>
  );
}
