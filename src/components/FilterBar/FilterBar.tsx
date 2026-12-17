import { useEffect, useRef } from 'react';
import type { WorkPriority, WorkStatus } from '../../types/work';
import type { ActiveFilterChip, OwnerWorkload, WorkFilters } from '../../utils/filters';
import { CloseIcon, SearchIcon } from '../icons/Icons';
import { SelectMenu, type SelectOption } from '../SelectMenu/SelectMenu';
import styles from './FilterBar.module.css';

const PRIORITY_OPTIONS: readonly SelectOption<WorkPriority | 'all'>[] = [
  { value: 'all', label: 'All priorities' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'high', label: 'High' },
  { value: 'normal', label: 'Normal' },
  { value: 'low', label: 'Low' },
];

const STATUS_OPTIONS: readonly SelectOption<WorkStatus | 'all'>[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'client_review', label: 'Client review' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'todo', label: 'To do' },
  { value: 'done', label: 'Done' },
];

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
          <SelectMenu
            id="filter-priority"
            ariaLabel="Filter by priority"
            value={filters.priority}
            options={PRIORITY_OPTIONS}
            isFiltered={filters.priority !== 'all'}
            onChange={(priority) => onPatchFilters({ priority })}
          />

          <SelectMenu
            id="filter-status"
            ariaLabel="Filter by status"
            value={filters.status}
            options={STATUS_OPTIONS}
            isFiltered={filters.status !== 'all'}
            onChange={(status) => onPatchFilters({ status })}
          />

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
