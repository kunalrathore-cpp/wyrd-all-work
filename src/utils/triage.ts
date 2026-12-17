import type { WorkItem, WorkPriority, WorkStatus } from '../types/work';
import { formatIsoShort } from './date';

export type TriageFilterKey =
  | 'all'
  | 'overdue'
  | 'blocked'
  | 'due_today'
  | 'client_review';

export type DueTone = 'overdue' | 'today' | 'soon' | 'later' | 'done';

export interface RelativeDueInfo {
  label: string;
  shortDate: string;
  tone: DueTone;
  deltaDays: number;
}

export interface TriageSummary {
  activeTotal: number;
  overdue: number;
  blocked: number;
  dueToday: number;
  clientReview: number;
  overdueClientReview: number;
  done: number;
}

export interface TriageBuckets {
  attention: WorkItem[];
  upcoming: WorkItem[];
  completed: WorkItem[];
}

const PRIORITY_WEIGHT: Record<WorkPriority, number> = {
  urgent: 4,
  high: 3,
  normal: 2,
  low: 1,
};

const STATUS_WEIGHT: Record<WorkStatus, number> = {
  blocked: 5,
  client_review: 4,
  in_progress: 3,
  todo: 2,
  done: 1,
};

function toUtcDayMs(isoDate: string): number {
  const parts = isoDate.split('-').map(Number);
  const year = parts[0] ?? 2026;
  const month = parts[1] ?? 1;
  const day = parts[2] ?? 1;
  return Date.UTC(year, month - 1, day);
}

/** Computes exact whole-day offset (`due - today`) independent of local timezone. */
export function diffDaysFromToday(dueIso: string, todayIso: string): number {
  const msPerDay = 86_400_000;
  return Math.round((toUtcDayMs(dueIso) - toUtcDayMs(todayIso)) / msPerDay);
}

/** Returns human-readable relative due copy and semantic tone for 10 AM scanning. */
export function getRelativeDue(
  item: Pick<WorkItem, 'due' | 'status'>,
  todayIso: string,
): RelativeDueInfo {
  const deltaDays = diffDaysFromToday(item.due, todayIso);
  const shortDate = formatIsoShort(item.due);

  if (item.status === 'done') {
    return { label: shortDate, shortDate, tone: 'done', deltaDays };
  }
  if (deltaDays < 0) {
    return {
      label: `${Math.abs(deltaDays)}d overdue`,
      shortDate,
      tone: 'overdue',
      deltaDays,
    };
  }
  if (deltaDays === 0) {
    return { label: 'Due today', shortDate, tone: 'today', deltaDays };
  }
  if (deltaDays === 1) {
    return { label: 'Tomorrow', shortDate, tone: 'soon', deltaDays };
  }
  if (deltaDays <= 3) {
    return { label: `In ${deltaDays}d`, shortDate, tone: 'soon', deltaDays };
  }
  return { label: shortDate, shortDate, tone: 'later', deltaDays };
}

export function isOverdue(item: WorkItem, todayIso: string): boolean {
  return item.status !== 'done' && item.due < todayIso;
}

export function isDueToday(item: WorkItem, todayIso: string): boolean {
  return item.status !== 'done' && item.due === todayIso;
}

export function needsImmediateAttention(item: WorkItem, todayIso: string): boolean {
  if (item.status === 'done') return false;
  return (
    item.due <= todayIso ||
    item.status === 'blocked' ||
    item.priority === 'urgent'
  );
}

function getAttentionRank(item: WorkItem, todayIso: string): number {
  const overdue = isOverdue(item, todayIso);
  const blocked = item.status === 'blocked';
  const urgent = item.priority === 'urgent';
  const dueToday = isDueToday(item, todayIso);

  if (overdue && blocked) return 0;
  if (overdue && urgent) return 1;
  if (overdue) return 2;
  if (blocked) return 3;
  if (dueToday) return 4;
  if (urgent) return 5;
  return 6;
}

/** Sorts work items so overdue, blocked, due-today, and urgent tasks surface first. */
export function compareWorkItems(a: WorkItem, b: WorkItem, todayIso: string): number {
  const aDone = a.status === 'done';
  const bDone = b.status === 'done';
  if (aDone !== bDone) return aDone ? 1 : -1;

  if (aDone && bDone) {
    const dueCmp = b.due.localeCompare(a.due);
    return dueCmp !== 0 ? dueCmp : a.id.localeCompare(b.id);
  }

  const rankDiff = getAttentionRank(a, todayIso) - getAttentionRank(b, todayIso);
  if (rankDiff !== 0) return rankDiff;

  const dueCmp = a.due.localeCompare(b.due);
  if (dueCmp !== 0) return dueCmp;

  const prioDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  if (prioDiff !== 0) return prioDiff;

  const statusDiff = STATUS_WEIGHT[b.status] - STATUS_WEIGHT[a.status];
  if (statusDiff !== 0) return statusDiff;

  return a.id.localeCompare(b.id);
}

/** Computes the 5-second KPI strip counts for the active scope/items. */
export function computeTriageSummary(items: WorkItem[], todayIso: string): TriageSummary {
  const summary: TriageSummary = {
    activeTotal: 0,
    overdue: 0,
    blocked: 0,
    dueToday: 0,
    clientReview: 0,
    overdueClientReview: 0,
    done: 0,
  };

  for (const item of items) {
    if (item.status === 'done') {
      summary.done += 1;
      continue;
    }

    summary.activeTotal += 1;
    if (item.due < todayIso) summary.overdue += 1;
    if (item.status === 'blocked') summary.blocked += 1;
    if (item.due === todayIso) summary.dueToday += 1;
    if (item.status === 'client_review') {
      summary.clientReview += 1;
      if (item.due < todayIso) summary.overdueClientReview += 1;
    }
  }

  return summary;
}

/** Filters items by a selected KPI triage pill. */
export function matchesTriageFilter(
  item: WorkItem,
  filter: TriageFilterKey,
  todayIso: string,
): boolean {
  if (filter === 'all') return true;
  if (filter === 'overdue') return isOverdue(item, todayIso);
  if (filter === 'blocked') return item.status === 'blocked';
  if (filter === 'due_today') return isDueToday(item, todayIso);
  return item.status === 'client_review';
}

/** Groups sorted items into Attention Now, Upcoming, and Completed buckets. */
export function bucketWorkItems(items: WorkItem[], todayIso: string): TriageBuckets {
  const sorted = [...items].sort((a, b) => compareWorkItems(a, b, todayIso));
  const attention: WorkItem[] = [];
  const upcoming: WorkItem[] = [];
  const completed: WorkItem[] = [];

  for (const item of sorted) {
    if (item.status === 'done') {
      completed.push(item);
    } else if (needsImmediateAttention(item, todayIso)) {
      attention.push(item);
    } else {
      upcoming.push(item);
    }
  }

  return { attention, upcoming, completed };
}
