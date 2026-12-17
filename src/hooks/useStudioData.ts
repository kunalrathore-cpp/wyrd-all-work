import { useEffect, useMemo, useState } from 'react';
import type { DatasetViewState, StudioDataset } from '../types/work';
import { applyDatasetState, fetchStudioDataset } from '../utils/dataset';

interface UseStudioDataResult {
  dataset: StudioDataset | null;
  error: string | null;
  datasetState: DatasetViewState;
  setDatasetState: (state: DatasetViewState) => void;
}

/**
 * Loads the real JSON workspace data and applies the active dataset state
 * (`normal`, `empty`, or `overloaded` 5x scale) cleanly with abort cleanup.
 */
export function useStudioData(): UseStudioDataResult {
  const [rawDataset, setRawDataset] = useState<StudioDataset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [datasetState, setDatasetState] = useState<DatasetViewState>('normal');

  useEffect(() => {
    const controller = new AbortController();

    fetchStudioDataset(controller.signal)
      .then((data) => setRawDataset(data))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to load studio data');
      });

    return () => controller.abort();
  }, []);

  const dataset = useMemo(() => {
    if (!rawDataset) return null;
    return applyDatasetState(rawDataset, datasetState);
  }, [rawDataset, datasetState]);

  return { dataset, error, datasetState, setDatasetState };
}
