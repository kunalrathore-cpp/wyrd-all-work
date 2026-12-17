export type WorkStatus =
  | 'todo'
  | 'in_progress'
  | 'client_review'
  | 'blocked'
  | 'done';

export type WorkPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface WorkItem {
  id: string;
  title: string;
  client: string;
  brand: string;
  type: string;
  status: WorkStatus;
  priority: WorkPriority;
  owners: string[];
  due: string; // YYYY-MM-DD
}

export interface WorkItemsPayload {
  today: string;
  items: WorkItem[];
}

export interface Person {
  initials: string;
  name: string;
  role: string;
}

export interface ClientInfo {
  name: string;
  brands: string[];
}

export interface PeopleAndClientsPayload {
  people: Person[];
  clients: ClientInfo[];
}

export interface StudioDataset {
  today: string;
  items: WorkItem[];
  people: Person[];
  clients: ClientInfo[];
}

export type DatasetViewState = 'normal' | 'empty' | 'overloaded';
