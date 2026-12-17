import { useCallback, useMemo, useRef, useState } from 'react';
import styles from './App.module.css';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { useStudioData } from './hooks/useStudioData';
import { useTheme } from './hooks/useTheme';
import type { ProductionScope } from './types/work';
import { formatIsoFull } from './utils/date';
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

  const visibleItems = useMemo(() => {
    if (!dataset) return [];
    return dataset.items.filter((item) => {
      if (selectedClient && item.client !== selectedClient) return false;
      if (productionScope !== 'all' && getProductionScope(item.type) !== productionScope) {
        return false;
      }
      return true;
    });
  }, [dataset, selectedClient, productionScope]);

  if (error) {
    return (
      <div className={styles.errorBanner} role="alert">
        <strong>Unable to load studio workspace:</strong> {error}
      </div>
    );
  }

  if (!dataset) {
    return <div className={styles.statusMessage}>Loading studio workspace…</div>;
  }

  const pageTitle = selectedClient ?? SCOPE_LABELS[productionScope];
  const activeCount = visibleItems.filter((item) => item.status !== 'done').length;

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
              {visibleItems.length} total items in view · {activeCount} active
            </p>
          </header>

          <section className={styles.shellPlaceholder} aria-label="Workspace shell status">
            <strong>Step 2 Shell Ready:</strong> Warm Light &amp; Charcoal Dark themes, responsive
            sidebar drawer, live production &amp; client counts, and Normal / Empty / 5× Load
            dataset switcher are wired. Next step: 10:00 AM Triage Hierarchy, Urgency Sorting &amp;
            Semantic Statuses.
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
