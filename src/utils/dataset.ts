import type {
  DatasetViewState,
  PeopleAndClientsPayload,
  StudioDataset,
  WorkItem,
  WorkItemsPayload,
} from '../types/work';

const BASE_URL = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export async function fetchStudioDataset(signal?: AbortSignal): Promise<StudioDataset> {
  const [workRes, metaRes] = await Promise.all([
    fetch(`${BASE_URL}data/work-items.json`, { signal }),
    fetch(`${BASE_URL}data/people-and-clients.json`, { signal }),
  ]);

  if (!workRes.ok) {
    throw new Error(`Failed to load work-items.json (${workRes.status})`);
  }
  if (!metaRes.ok) {
    throw new Error(`Failed to load people-and-clients.json (${metaRes.status})`);
  }

  const [workData, metaData] = (await Promise.all([
    workRes.json(),
    metaRes.json(),
  ])) as [WorkItemsPayload, PeopleAndClientsPayload];

  return {
    today: workData.today,
    items: workData.items,
    people: metaData.people,
    clients: metaData.clients,
  };
}

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const parts = isoDate.split('-').map(Number);
  const year = parts[0] ?? 2026;
  const month = parts[1] ?? 11;
  const day = parts[2] ?? 20;
  const date = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return date.toISOString().slice(0, 10);
}

/**
 * Generates Normal (50), Empty (0), and Overloaded 5x (250) views
 * from the real data/work-items.json payload.
 */
export function applyDatasetState(
  dataset: StudioDataset,
  state: DatasetViewState,
): StudioDataset {
  if (state === 'normal') {
    return dataset;
  }

  if (state === 'empty') {
    return {
      ...dataset,
      items: [],
    };
  }

  const batchTags = ['', 'Q4 Retainer', 'Holiday Push', 'Social Cutdowns', 'Paid Ads'];
  const overloadedItems: WorkItem[] = [];

  for (let batch = 0; batch < 5; batch++) {
    const tag = batchTags[batch] ?? '';
    for (let index = 0; index < dataset.items.length; index++) {
      const source = dataset.items[index];
      if (!source) continue;

      if (batch === 0) {
        overloadedItems.push(source);
        continue;
      }

      const seqNumber = 101 + batch * dataset.items.length + index;
      overloadedItems.push({
        ...source,
        id: `WRD-${seqNumber}`,
        title: `${source.title} (${tag})`,
        due: shiftIsoDate(source.due, (batch - 2) * 2),
      });
    }
  }

  return {
    ...dataset,
    items: overloadedItems,
  };
}
