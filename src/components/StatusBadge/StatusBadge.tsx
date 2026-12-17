import type { WorkPriority, WorkStatus } from '../../types/work';
import { AlertOctagonIcon, CheckCircleIcon, EyeIcon } from '../icons/Icons';
import styles from './StatusBadge.module.css';

const STATUS_LABELS: Record<WorkStatus, string> = {
  blocked: 'Blocked',
  client_review: 'Client review',
  in_progress: 'In progress',
  todo: 'To do',
  done: 'Done',
};

const PRIORITY_LABELS: Record<WorkPriority, string> = {
  urgent: 'Urgent',
  high: 'High',
  normal: 'Normal',
  low: 'Low',
};

interface StatusBadgeProps {
  status: WorkStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`${styles.statusPill} ${styles[status]}`}>
      {status === 'blocked' && <AlertOctagonIcon />}
      {status === 'client_review' && <EyeIcon />}
      {status === 'in_progress' && <span className={styles.diamondMark} aria-hidden="true" />}
      {status === 'todo' && <span className={styles.triangleMark} aria-hidden="true" />}
      {status === 'done' && <CheckCircleIcon />}
      <span>{STATUS_LABELS[status]}</span>
    </span>
  );
}

interface PriorityTagProps {
  priority: WorkPriority;
  isDone: boolean;
}

export function PriorityTag({ priority, isDone }: PriorityTagProps) {
  if (isDone) {
    return <span className={styles.mutedDone}>{PRIORITY_LABELS[priority]}</span>;
  }

  return (
    <span className={`${styles.priorityTag} ${styles[priority]}`}>
      {PRIORITY_LABELS[priority]}
    </span>
  );
}
