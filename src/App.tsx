import { useCallback, useMemo, useRef, useState } from 'react';
import styles from './App.module.css';
import { EmptyState } from './components/EmptyState';
import { FilterBar } from './components/FilterBar';
import { JobDetailDrawer } from './components/JobDetailDrawer';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { TriageStrip } from './components/TriageStrip';
import { WorkList } from './components/WorkList';
import { useStudioData } from './hooks/useStudioData';
import { useTheme } from './hooks/useTheme';
import { useWorkspaceUrlState } from './hooks/useWorkspaceUrlState';
import type { ProductionScope, WorkItem } from './types/work';
import { formatIsoFull } from './utils/date';
import {
  applyWorkFilters,
  buildActiveFilterChips,
  computeOwnerWorkloads,
} from './utils/filters';
import { computeTriageSummary, matchesTriageFilter } from './utils/triage';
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
  const {
    datasetState,
    productionScope,
    selectedClient,
    triageFilter,
    filters,
    selectedJobId,
    attentionOnly,
    setDatasetState,
    setProductionScope,
    setSelectedClient,
    setTriageFilter,
    patchFilters,
    setSelectedJobId,
    toggleAttentionOnly,
    clearAllFilters,
  } = useWorkspaceUrlState();

  const { dataset, error } = useStudioData(datasetState);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, toggleTheme] = useTheme();

  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerTriggerRef = useRef<HTMLButtonElement | null>(null);

  const handleCloseSidebar = useCallback(() => {
    if (!isSidebarOpen) return;
    setIsSidebarOpen(false);
    requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  }, [isSidebarOpen]);

  const handleSelectJob = useCallback(
    (item: WorkItem, triggerEl: HTMLButtonElement) => {
      drawerTriggerRef.current = triggerEl;
      setSelectedJobId(item.id);
    },
    [setSelectedJobId],
  );

  const handleCloseDrawer = useCallback(() => {
    setSelectedJobId(null);
    requestAnimationFrame(() => {
      if (drawerTriggerRef.current?.isConnected) {
        drawerTriggerRef.current.focus();
      }
    });
  }, [setSelectedJobId]);

  const peopleByInitials = useMemo(
    () => new Map((dataset?.people ?? []).map((person) => [person.initials, person])),
    [dataset],
  );

  const selectedJob = useMemo(() => {
    if (!dataset || !selectedJobId) return null;
    return dataset.items.find((item) => item.id === selectedJobId) ?? null;
  }, [dataset, selectedJobId]);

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

  const ownerWorkloads = useMemo(
    () => (dataset ? computeOwnerWorkloads(scopedItems, dataset.people, dataset.today) : []),
    [scopedItems, dataset],
  );

  const facetFilteredItems = useMemo(
    () => applyWorkFilters(scopedItems, filters, peopleByInitials),
    [scopedItems, filters, peopleByInitials],
  );

  const triageSummary = useMemo(
    () => (dataset ? computeTriageSummary(facetFilteredItems, dataset.today) : null),
    [facetFilteredItems, dataset],
  );

  const displayedItems = useMemo(() => {
    if (!dataset) return [];
    return facetFilteredItems.filter((item) =>
      matchesTriageFilter(item, triageFilter, dataset.today),
    );
  }, [facetFilteredItems, triageFilter, dataset]);

  const activeChips = useMemo(
    () =>
      buildActiveFilterChips({
        productionScope,
        selectedClient,
        triageFilter,
        filters,
        peopleByInitials,
        onResetScope: () => setProductionScope('all'),
        onResetClient: () => setSelectedClient(null),
        onResetTriage: () => setTriageFilter('all'),
        onPatchFilters: patchFilters,
      }),
    [
      productionScope,
      selectedClient,
      triageFilter,
      filters,
      peopleByInitials,
      setProductionScope,
      setSelectedClient,
      setTriageFilter,
      patchFilters,
    ],
  );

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

          <FilterBar
            filters={filters}
            onPatchFilters={patchFilters}
            ownerWorkloads={ownerWorkloads}
            activeChips={activeChips}
            onClearAll={clearAllFilters}
          />

          {displayedItems.length === 0 ? (
            <EmptyState
              variant={dataset.items.length === 0 ? 'workspace_empty' : 'filtered_empty'}
              activeFilterCount={activeChips.length}
              onResetFilters={clearAllFilters}
              onRestoreNormalData={() => setDatasetState('normal')}
            />
          ) : (
            <WorkList
              key={datasetState}
              items={displayedItems}
              totalDatasetItems={dataset.items.length}
              today={dataset.today}
              peopleByInitials={peopleByInitials}
              selectedJobId={selectedJob?.id ?? null}
              onSelectJob={handleSelectJob}
              attentionOnly={attentionOnly}
              onToggleAttentionOnly={toggleAttentionOnly}
            />
          )}
        </main>
      </div>

      <JobDetailDrawer
        item={selectedJob}
        today={dataset.today}
        peopleByInitials={peopleByInitials}
        onClose={handleCloseDrawer}
        onFilterByClient={(client) => setSelectedClient(client)}
        onFilterByOwner={(initials) => patchFilters({ owner: initials })}
      />
    </div>
  );
}

export default App;
