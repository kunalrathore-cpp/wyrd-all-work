import { useEffect, useState } from 'react';
import type { StudioDataset } from './types/work';
import { fetchStudioDataset } from './utils/dataset';

export function App() {
  const [dataset, setDataset] = useState<StudioDataset | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchStudioDataset(controller.signal)
      .then((data) => setDataset(data))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to load studio data');
      });
    return () => controller.abort();
  }, []);

  if (error) {
    return <main style={{ padding: 32 }}>Error: {error}</main>;
  }

  if (!dataset) {
    return <main style={{ padding: 32 }}>Loading workspace…</main>;
  }

  return (
    <main style={{ padding: '48px 32px', maxWidth: 820, margin: '0 auto' }}>
      <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--muted)' }}>
        Production
      </p>
      <h1 style={{ fontFamily: 'var(--serif)', fontWeight: 400, fontSize: 42, margin: '8px 0 6px' }}>
        All work
      </h1>
      <p style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--ink-soft)' }}>
        {dataset.items.length} jobs across {dataset.clients.length} clients (today: {dataset.today})
      </p>
    </main>
  );
}

export default App;
