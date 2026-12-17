import type {
  DatasetViewState,
  ProductionScope,
  WorkPriority,
  WorkStatus,
} from '../types/work';
import { INITIAL_WORK_FILTERS, type WorkFilters } from './filters';
import type { TriageFilterKey } from './triage';

export interface WorkspaceUrlState {
  datasetState: DatasetViewState;
  productionScope: ProductionScope;
  selectedClient: string | null;
  triageFilter: TriageFilterKey;
  filters: WorkFilters;
  selectedJobId: string | null;
  attentionOnly: boolean;
}

export const DEFAULT_WORKSPACE_STATE: WorkspaceUrlState = {
  datasetState: 'normal',
  productionScope: 'all',
  selectedClient: null,
  triageFilter: 'all',
  filters: INITIAL_WORK_FILTERS,
  selectedJobId: null,
  attentionOnly: false,
};

const VALID_DATASET_STATES = new Set<DatasetViewState>(['normal', 'empty', 'overloaded']);
const VALID_SCOPES = new Set<ProductionScope>(['all', 'shoots', 'post', 'deliveries']);
const VALID_TRIAGE = new Set<TriageFilterKey>([
  'all',
  'overdue',
  'blocked',
  'due_today',
  'client_review',
]);
const VALID_PRIORITIES = new Set<WorkPriority | 'all'>([
  'all',
  'urgent',
  'high',
  'normal',
  'low',
]);
const VALID_STATUSES = new Set<WorkStatus | 'all'>([
  'all',
  'todo',
  'in_progress',
  'client_review',
  'blocked',
  'done',
]);

function pickValid<T extends string>(
  raw: string | null,
  validSet: ReadonlySet<T>,
  fallback: T,
): T {
  if (raw !== null && validSet.has(raw as T)) {
    return raw as T;
  }
  return fallback;
}

/** Parses workspace state safely from `window.location.search`, ignoring invalid values. */
export function parseWorkspaceUrlState(search: string): WorkspaceUrlState {
  const params = new URLSearchParams(search);

  const datasetState = pickValid(params.get('state'), VALID_DATASET_STATES, 'normal');
  const productionScope = pickValid(params.get('scope'), VALID_SCOPES, 'all');
  const triageFilter = pickValid(params.get('triage'), VALID_TRIAGE, 'all');
  const priority = pickValid(params.get('priority'), VALID_PRIORITIES, 'all');
  const status = pickValid(params.get('status'), VALID_STATUSES, 'all');

  const clientParam = params.get('client')?.trim() || null;
  const ownerParam = params.get('owner')?.trim() || null;
  const queryParam = params.get('q') ?? '';
  const jobParam = params.get('job')?.trim() || null;
  const hideDone = params.get('hideDone') === '1' && status !== 'done';
  const attentionOnly = params.get('focus') === '1' && datasetState === 'overloaded';

  return {
    datasetState,
    productionScope,
    selectedClient: clientParam,
    triageFilter,
    filters: {
      search: queryParam,
      owner: ownerParam,
      priority,
      status,
      hideDone,
    },
    selectedJobId: jobParam,
    attentionOnly,
  };
}

/** Serializes non-default workspace state into a clean query string (without `?` if empty). */
export function serializeWorkspaceUrlState(state: WorkspaceUrlState): string {
  const params = new URLSearchParams();

  if (state.datasetState !== 'normal') params.set('state', state.datasetState);
  if (state.productionScope !== 'all') params.set('scope', state.productionScope);
  if (state.selectedClient) params.set('client', state.selectedClient);
  if (state.triageFilter !== 'all') params.set('triage', state.triageFilter);
  if (state.filters.owner) params.set('owner', state.filters.owner);
  if (state.filters.priority !== 'all') params.set('priority', state.filters.priority);
  if (state.filters.status !== 'all') params.set('status', state.filters.status);
  if (state.filters.hideDone) params.set('hideDone', '1');
  if (state.filters.search.trim()) params.set('q', state.filters.search);
  if (state.attentionOnly && state.datasetState === 'overloaded') params.set('focus', '1');
  if (state.selectedJobId) params.set('job', state.selectedJobId);

  return params.toString();
}
