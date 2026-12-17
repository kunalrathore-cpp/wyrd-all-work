import { useCallback, useEffect, useState } from 'react';
import type { DatasetViewState, ProductionScope } from '../types/work';
import { INITIAL_WORK_FILTERS, type WorkFilters } from '../utils/filters';
import type { TriageFilterKey } from '../utils/triage';
import {
  DEFAULT_WORKSPACE_STATE,
  parseWorkspaceUrlState,
  serializeWorkspaceUrlState,
  type WorkspaceUrlState,
} from '../utils/urlState';

function readInitialWorkspaceState(): WorkspaceUrlState {
  if (typeof window === 'undefined') return DEFAULT_WORKSPACE_STATE;
  return parseWorkspaceUrlState(window.location.search);
}

/**
 * Single source of truth for workspace navigation, filters, dataset simulation state,
 * and open detail drawer ID — synced cleanly to URL query params so page refresh
 * preserves the exact user context without polluting default `/` visits.
 */
export function useWorkspaceUrlState() {
  const [state, setState] = useState<WorkspaceUrlState>(readInitialWorkspaceState);

  useEffect(() => {
    const query = serializeWorkspaceUrlState(state);
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [state]);

  useEffect(() => {
    const handlePopState = () => {
      setState(parseWorkspaceUrlState(window.location.search));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const setDatasetState = useCallback((datasetState: DatasetViewState) => {
    setState((prev) => ({
      ...prev,
      datasetState,
      selectedJobId: null,
      attentionOnly: datasetState === 'overloaded' ? prev.attentionOnly : false,
    }));
  }, []);

  const setProductionScope = useCallback((productionScope: ProductionScope) => {
    setState((prev) => ({ ...prev, productionScope }));
  }, []);

  const setSelectedClient = useCallback((selectedClient: string | null) => {
    setState((prev) => ({ ...prev, selectedClient }));
  }, []);

  const setTriageFilter = useCallback((triageFilter: TriageFilterKey) => {
    setState((prev) => ({ ...prev, triageFilter }));
  }, []);

  const patchFilters = useCallback((patch: Partial<WorkFilters>) => {
    setState((prev) => {
      const nextFilters = { ...prev.filters, ...patch };
      if (patch.status === 'done') {
        nextFilters.hideDone = false;
      }
      return { ...prev, filters: nextFilters };
    });
  }, []);

  const setSelectedJobId = useCallback((selectedJobId: string | null) => {
    setState((prev) => ({ ...prev, selectedJobId }));
  }, []);

  const toggleAttentionOnly = useCallback(() => {
    setState((prev) => ({ ...prev, attentionOnly: !prev.attentionOnly }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setState((prev) => ({
      ...prev,
      productionScope: 'all',
      selectedClient: null,
      triageFilter: 'all',
      filters: INITIAL_WORK_FILTERS,
      attentionOnly: false,
    }));
  }, []);

  return {
    ...state,
    setDatasetState,
    setProductionScope,
    setSelectedClient,
    setTriageFilter,
    patchFilters,
    setSelectedJobId,
    toggleAttentionOnly,
    clearAllFilters,
  };
}
