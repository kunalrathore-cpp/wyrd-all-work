import { useEffect, useRef } from 'react';
import type { ProductionScope } from '../../types/work';
import type { ClientNavSummary } from '../../utils/workMeta';
import { CloseIcon } from '../icons/Icons';
import styles from './Sidebar.module.css';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  productionScope: ProductionScope;
  onSelectProductionScope: (scope: ProductionScope) => void;
  selectedClient: string | null;
  onSelectClient: (client: string | null) => void;
  scopeCounts: Record<ProductionScope, number>;
  clientSummaries: ClientNavSummary[];
}

const PRODUCTION_ITEMS: Array<{ id: ProductionScope; label: string }> = [
  { id: 'all', label: 'All work' },
  { id: 'shoots', label: 'Shoots' },
  { id: 'post', label: 'Post' },
  { id: 'deliveries', label: 'Deliveries' },
];

export function Sidebar({
  isOpen,
  onClose,
  productionScope,
  onSelectProductionScope,
  selectedClient,
  onSelectClient,
  scopeCounts,
  clientSummaries,
}: SidebarProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />}
      <aside
        id="workspace-sidebar"
        className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}
        aria-label="Workspace navigation"
      >
        <div className={styles.brandRow}>
          <div className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true" />
            <span>Workspace</span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.mobileClose}
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <CloseIcon />
          </button>
        </div>

        <div>
          <p className={styles.sectionLabel}>Production</p>
          <nav className={styles.navList} aria-label="Production stages">
            {PRODUCTION_ITEMS.map((item) => {
              const isActive = productionScope === item.id && selectedClient === null;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.navButton} ${isActive ? styles.navButtonActive : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    onSelectProductionScope(item.id);
                    onSelectClient(null);
                    onClose();
                  }}
                >
                  <span className={styles.navText}>{item.label}</span>
                  <span className={styles.navCount}>{scopeCounts[item.id]}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          <p className={styles.sectionLabel}>Clients</p>
          <nav className={styles.navList} aria-label="Client filter">
            {clientSummaries.map((client) => {
              const isActive = selectedClient === client.name;
              const tooltipLabel =
                client.attentionCount > 0
                  ? `${client.name}: ${client.activeCount} active jobs, ${client.attentionCount} needing immediate attention`
                  : `${client.name}: ${client.activeCount} active jobs`;

              return (
                <button
                  key={client.name}
                  type="button"
                  className={`${styles.navButton} ${isActive ? styles.navButtonActive : ''}`}
                  aria-pressed={isActive}
                  onClick={() => {
                    onSelectClient(isActive ? null : client.name);
                    onClose();
                  }}
                  title={tooltipLabel}
                >
                  <span className={styles.navLeft}>
                    {client.attentionCount > 0 && (
                      <span className={styles.riskDot} aria-hidden="true" />
                    )}
                    <span className={styles.navText}>{client.name}</span>
                  </span>
                  <span className={styles.navCount}>
                    {client.attentionCount > 0 && (
                      <>
                        <span className={styles.riskCount}>{client.attentionCount}!</span>
                        <span className="sr-only">needing immediate attention,</span>
                      </>
                    )}
                    <span>{client.activeCount}</span>
                    <span className="sr-only">active</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className={styles.footerNote}>
          10:00 AM studio triage. Red indicators mark clients with overdue or blocked work.
        </div>
      </aside>
    </>
  );
}
