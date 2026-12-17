import { useCallback, useMemo, useRef, useState } from 'react';
import styles from './App.module.css';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { TriageStrip } from './components/TriageStrip';
import { WorkList } from './components/WorkList';
import { useStudioData } from './hooks/useStudioData';
import { useTheme } from './hooks/useTheme';
import type { ProductionScope } from './types/work';
import { formatIsoFull } from './utils/date';
import {
  computeTriageSummary,
  matchesTriageFilter,
  type TriageFilterKey,
} from './utils/triage';
import {
  computeClientSummaries,
  computeScopeCounts,
  getProductionScope,
} from './utils/workMeta';

const SCOPE_LABELS: Record<ProductionScope, string> = {
  all: 'All work',
  shoots: 'Shoots & Prep',
  post: 'Post-Production',
  deliveries: 'Deliveries & Copy',
};

export function App() {
  const { dataset, error, datasetState, setDatasetState } = useStudioData();
  const [productionScope, setProductionScope] = useState<ProductionScope>('all');
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [triageFilter, setTriageFilter] = useState<TriageFilterKey>('all');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, toggleTheme] = useTheme();
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  const handleCloseSidebar = useCallback(() => {
    if (!isSidebarOpen) return;
    setIsSidebarOpen(false);
    requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  }, [isSidebarOpen]);

  const scopeCounts = useMemo(
    () => (dataset ? computeScopeCounts(dataset.items) : { all: 0, shoots: 0, post: 0, deliveries: 0 }),
    [dataset],
  );

  const clientSummaries = useMemo(
    () => (dataset ? computeClientSummaries(dataset.items, dataset.clients, dataset.today) : []),
    [dataset],
  );

  const scopedItems = useMemo(() => {
    if (!dataset) return [];
    return dataset.items.filter((item) => {
      if (selectedClient && item.client !== selectedClient) return false;
      if (productionScope !== 'all' && getProductionScope(item.type) !== productionScope) {
        return false;
      }
      return true;
    });
  }, [dataset, selectedClient, productionScope]);

  const triageSummary = useMemo(
    () => (dataset ? computeTriageSummary(scopedItems, dataset.today) : null),
    [scopedItems, dataset],
  );

  const displayedItems = useMemo(() => {
    if (!dataset) return [];
    return scopedItems.filter((item) =>
      matchesTriageFilter(item, triageFilter, dataset.today),
    );
  }, [scopedItems, triageFilter, dataset]);

  if (error) {
    return (
      <div className={styles.errorBanner} role="alert">
        <strong>Unable to load studio workspace:</strong> {error}
      </div>
    );
  }

  if (!dataset || !triageSummary) {
    return <div className={styles.statusMessage}>Loading studio workspace…</div>;
  }

  const pageTitle = selectedClient ?? SCOPE_LABELS[productionScope];

  return (
    <div className={styles.shell}>
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={handleCloseSidebar}
        productionScope={productionScope}
        onSelectProductionScope={setProductionScope}
        selectedClient={selectedClient}
        onSelectClient={setSelectedClient}
        scopeCounts={scopeCounts}
        clientSummaries={clientSummaries}
      />

      <div className={styles.contentColumn}>
        <TopBar
          todayFormatted={formatIsoFull(dataset.today)}
          datasetState={datasetState}
          onChangeDatasetState={setDatasetState}
          theme={theme}
          onToggleTheme={toggleTheme}
          isSidebarOpen={isSidebarOpen}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          menuButtonRef={menuButtonRef}
        />

        <main className={styles.main}>
          <header className={styles.pageHead}>
            <p className={styles.eyebrow}>{selectedClient ? 'Client Focus' : 'Production'}</p>
            <h1 className={styles.title}>{pageTitle}</h1>
            <p className={styles.subtitle}>
              {triageSummary.activeTotal} active across{' '}
              {selectedClient ? '1 client' : `${dataset.clients.length} clients`} ·{' '}
              {triageSummary.overdue + triageSummary.blocked > 0
                ? `${triageSummary.overdue} overdue, ${triageSummary.blocked} blocked`
                : 'nothing overdue or blocked'}
            </p>
          </header>

          <TriageStrip
            summary={triageSummary}
            activeFilter={triageFilter}
            onSelectFilter={setTriageFilter}
          />

          <WorkList
            items={displayedItems}
            today={dataset.today}
            people={dataset.people}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
