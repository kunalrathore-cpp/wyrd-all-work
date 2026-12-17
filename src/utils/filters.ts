import type {
  Person,
  ProductionScope,
  WorkItem,
  WorkPriority,
  WorkStatus,
} from '../types/work';
import type { TriageFilterKey } from './triage';
import { isOverdue } from './triage';

export interface WorkFilters {
  search: string;
  owner: string | null;
  priority: WorkPriority | 'all';
  status: WorkStatus | 'all';
  hideDone: boolean;
}

export const INITIAL_WORK_FILTERS: WorkFilters = {
  search: '',
  owner: null,
  priority: 'all',
  status: 'all',
  hideDone: false,
};

export interface OwnerWorkload {
  person: Person;
  activeCount: number;
  overdueCount: number;
  blockedCount: number;
  attentionCount: number;
}

export interface ActiveFilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

/** Computes active job load and risk indicators for each team member. */
export function computeOwnerWorkloads(
  items: WorkItem[],
  people: Person[],
  todayIso: string,
): OwnerWorkload[] {
  const counts = new Map<
    string,
    { active: number; overdue: number; blocked: number; attention: number }
  >();

  for (const person of people) {
    counts.set(person.initials, { active: 0, overdue: 0, blocked: 0, attention: 0 });
  }

  for (const item of items) {
    if (item.status === 'done') continue;
    const overdue = isOverdue(item, todayIso);
    const blocked = item.status === 'blocked';

    for (const initials of item.owners) {
      const entry = counts.get(initials) ?? {
        active: 0,
        overdue: 0,
        blocked: 0,
        attention: 0,
      };
      entry.active += 1;
      if (overdue) entry.overdue += 1;
      if (blocked) entry.blocked += 1;
      if (overdue || blocked) entry.attention += 1;
      counts.set(initials, entry);
    }
  }

  return people
    .map((person) => {
      const stats = counts.get(person.initials) ?? {
        active: 0,
        overdue: 0,
        blocked: 0,
        attention: 0,
      };
      return {
        person,
        activeCount: stats.active,
        overdueCount: stats.overdue,
        blockedCount: stats.blocked,
        attentionCount: stats.attention,
      };
    })
    .sort((a, b) => b.attentionCount - a.attentionCount || b.activeCount - a.activeCount);
}

/** Applies search, owner, priority, status, and hide-done filters cleanly. */
export function applyWorkFilters(
  items: WorkItem[],
  filters: WorkFilters,
  peopleByInitials: ReadonlyMap<string, Person>,
): WorkItem[] {
  const query = filters.search.trim().toLowerCase();

  return items.filter((item) => {
    if (filters.hideDone && item.status === 'done') return false;
    if (filters.owner && !item.owners.includes(filters.owner)) return false;
    if (filters.priority !== 'all' && item.priority !== filters.priority) return false;
    if (filters.status !== 'all' && item.status !== filters.status) return false;

    if (query) {
      const ownerMatches = item.owners.some((initials) => {
        const person = peopleByInitials.get(initials);
        return (
          initials.toLowerCase().includes(query) ||
          (person?.name.toLowerCase().includes(query) ?? false) ||
          (person?.role.toLowerCase().includes(query) ?? false)
        );
      });

      const textMatches =
        item.title.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query) ||
        item.client.toLowerCase().includes(query) ||
        item.brand.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query);

      if (!textMatches && !ownerMatches) return false;
    }

    return true;
  });
}

const SCOPE_CHIP_LABELS: Record<Exclude<ProductionScope, 'all'>, string> = {
  shoots: 'Stage: Shoots',
  post: 'Stage: Post',
  deliveries: 'Stage: Deliveries',
};

const TRIAGE_CHIP_LABELS: Record<Exclude<TriageFilterKey, 'all'>, string> = {
  overdue: 'Triage: Overdue',
  blocked: 'Triage: Blocked',
  due_today: 'Triage: Due today',
  client_review: 'Triage: Client review',
};

interface BuildChipsParams {
  productionScope: ProductionScope;
  selectedClient: string | null;
  triageFilter: TriageFilterKey;
  filters: WorkFilters;
  peopleByInitials: ReadonlyMap<string, Person>;
  onResetScope: () => void;
  onResetClient: () => void;
  onResetTriage: () => void;
  onPatchFilters: (patch: Partial<WorkFilters>) => void;
}

export function buildActiveFilterChips({
  productionScope,
  selectedClient,
  triageFilter,
  filters,
  peopleByInitials,
  onResetScope,
  onResetClient,
  onResetTriage,
  onPatchFilters,
}: BuildChipsParams): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (productionScope !== 'all') {
    chips.push({
      key: 'scope',
      label: SCOPE_CHIP_LABELS[productionScope],
      onRemove: onResetScope,
    });
  }

  if (selectedClient) {
    chips.push({
      key: 'client',
      label: `Client: ${selectedClient}`,
      onRemove: onResetClient,
    });
  }

  if (triageFilter !== 'all') {
    chips.push({
      key: 'triage',
      label: TRIAGE_CHIP_LABELS[triageFilter],
      onRemove: onResetTriage,
    });
  }

  if (filters.owner) {
    const person = peopleByInitials.get(filters.owner);
    chips.push({
      key: 'owner',
      label: `Owner: ${person ? `${person.name} (${filters.owner})` : filters.owner}`,
      onRemove: () => onPatchFilters({ owner: null }),
    });
  }

  if (filters.priority !== 'all') {
    chips.push({
      key: 'priority',
      label: `Priority: ${filters.priority}`,
      onRemove: () => onPatchFilters({ priority: 'all' }),
    });
  }

  if (filters.status !== 'all') {
    chips.push({
      key: 'status',
      label: `Status: ${filters.status.replace('_', ' ')}`,
      onRemove: () => onPatchFilters({ status: 'all' }),
    });
  }

  if (filters.hideDone) {
    chips.push({
      key: 'hideDone',
      label: 'Done hidden',
      onRemove: () => onPatchFilters({ hideDone: false }),
    });
  }

  if (filters.search.trim()) {
    chips.push({
      key: 'search',
      label: `Search: "${filters.search.trim()}"`,
      onRemove: () => onPatchFilters({ search: '' }),
    });
  }

  return chips;
}
