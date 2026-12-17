/** Workflow status of a studio production job. */
export type WorkStatus =
  | 'todo'
  | 'in_progress'
  | 'client_review'
  | 'blocked'
  | 'done';

/** Relative urgency priority level of a job. */
export type WorkPriority = 'low' | 'normal' | 'high' | 'urgent';

/** Single job record loaded from `data/work-items.json`. */
export interface WorkItem {
  id: string;
  title: string;
  client: string;
  brand: string;
  type: string;
  status: WorkStatus;
  priority: WorkPriority;
  owners: string[];
  /** ISO calendar date (`YYYY-MM-DD`). */
  due: string;
}

export interface WorkItemsPayload {
  today: string;
  items: WorkItem[];
}

/** Studio team member resolved from `data/people-and-clients.json`. */
export interface Person {
  initials: string;
  name: string;
  role: string;
}

/** Client account and its associated brands. */
export interface ClientInfo {
  name: string;
  brands: string[];
}

export interface PeopleAndClientsPayload {
  people: Person[];
  clients: ClientInfo[];
}

/** Combined studio dataset used across the application. */
export interface StudioDataset {
  today: string;
  items: WorkItem[];
  people: Person[];
  clients: ClientInfo[];
}

/** Simulated dataset scale states required by the assignment brief. */
export type DatasetViewState = 'normal' | 'empty' | 'overloaded';

/** High-level production navigation buckets in the sidebar. */
export type ProductionScope = 'all' | 'shoots' | 'post' | 'deliveries';
