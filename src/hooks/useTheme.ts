import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'wyrd-theme';

interface ViewTransitionHandle {
  ready: Promise<void>;
}

interface DocumentWithViewTransition {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionHandle;
}

function getInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') {
      return attr;
    }
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function persistTheme(next: ThemeMode): void {
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage write errors in restricted browsing contexts.
  }
}

export function useTheme(): [ThemeMode, (event?: MouseEvent<HTMLButtonElement>) => void] {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const handleMediaChange = (event: MediaQueryListEvent) => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored !== 'light' && stored !== 'dark') {
          setTheme(event.matches ? 'dark' : 'light');
        }
      } catch {
        setTheme(event.matches ? 'dark' : 'light');
      }
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      if (event.newValue === 'light' || event.newValue === 'dark') {
        setTheme(event.newValue);
      }
    };

    media.addEventListener('change', handleMediaChange);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      media.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const toggleTheme = useCallback(
    (event?: MouseEvent<HTMLButtonElement>) => {
      const next: ThemeMode = theme === 'light' ? 'dark' : 'light';
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const doc = document as Document & DocumentWithViewTransition;

      if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
        setTheme(next);
        persistTheme(next);
        return;
      }

      const rect = event?.currentTarget.getBoundingClientRect();
      const hasButtonOrigin = rect && rect.width > 0 && rect.height > 0;
      const originX = hasButtonOrigin ? rect.left + rect.width / 2 : window.innerWidth - 28;
      const originY = hasButtonOrigin ? rect.top + rect.height / 2 : 24;

      const maxX = Math.max(originX, window.innerWidth - originX);
      const maxY = Math.max(originY, window.innerHeight - originY);
      const endRadius = Math.hypot(maxX, maxY);

      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          setTheme(next);
        });
        persistTheme(next);
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${originX}px ${originY}px)`,
                `circle(${endRadius}px at ${originX}px ${originY}px)`,
              ],
            },
            {
              duration: 500,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => {
          // Ignore aborted transitions when rapidly toggling themes.
        });
    },
    [theme],
  );

  return [theme, toggleTheme];
}
