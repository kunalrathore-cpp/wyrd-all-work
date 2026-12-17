import type { ClientInfo, ProductionScope, WorkItem } from '../types/work';

export interface ClientNavSummary {
  name: string;
  activeCount: number;
  attentionCount: number;
}

const SHOOT_TYPES = new Set(['Shoot Prep', 'Script', 'Storyboard']);
const POST_TYPES = new Set([
  'Offline Cut',
  'Online Cut',
  'Colour Grade',
  'Sound Mix',
  'Edit Feedback',
]);

/** Maps a granular job `type` into one of the three sidebar production stages. */
export function getProductionScope(jobType: string): Exclude<ProductionScope, 'all'> {
  if (SHOOT_TYPES.has(jobType)) return 'shoots';
  if (POST_TYPES.has(jobType)) return 'post';
  return 'deliveries';
}

/** Counts non-completed jobs per production stage for sidebar badges. */
export function computeScopeCounts(items: WorkItem[]): Record<ProductionScope, number> {
  const counts: Record<ProductionScope, number> = {
    all: 0,
    shoots: 0,
    post: 0,
    deliveries: 0,
  };

  for (const item of items) {
    if (item.status === 'done') continue;
    counts.all += 1;
    counts[getProductionScope(item.type)] += 1;
  }

  return counts;
}

/** Summarizes active and high-risk (overdue or blocked) jobs per client. */
export function computeClientSummaries(
  items: WorkItem[],
  clients: ClientInfo[],
  today: string,
): ClientNavSummary[] {
  return clients.map((client) => {
    let activeCount = 0;
    let attentionCount = 0;

    for (const item of items) {
      if (item.client !== client.name || item.status === 'done') continue;
      activeCount += 1;
      if (item.status === 'blocked' || item.due < today) {
        attentionCount += 1;
      }
    }

    return {
      name: client.name,
      activeCount,
      attentionCount,
    };
  });
}
