import type { MouseEvent, RefObject } from 'react';
import type { ThemeMode } from '../../hooks/useTheme';
import type { DatasetViewState } from '../../types/work';
import { MenuIcon, MoonIcon, SunIcon } from '../icons/Icons';
import styles from './TopBar.module.css';

interface TopBarProps {
  todayFormatted: string;
  datasetState: DatasetViewState;
  onChangeDatasetState: (state: DatasetViewState) => void;
  theme: ThemeMode;
  onToggleTheme: (event?: MouseEvent<HTMLButtonElement>) => void;
  isSidebarOpen: boolean;
  onOpenSidebar: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
}

const STATE_OPTIONS: Array<{ id: DatasetViewState; label: string }> = [
  { id: 'normal', label: 'Normal (50)' },
  { id: 'empty', label: 'Empty (0)' },
  { id: 'overloaded', label: '5x Load (250)' },
];

export function TopBar({
  todayFormatted,
  datasetState,
  onChangeDatasetState,
  theme,
  onToggleTheme,
  isSidebarOpen,
  onOpenSidebar,
  menuButtonRef,
}: TopBarProps) {
  return (
    <header className={styles.topBar}>
      <div className={styles.left}>
        <button
          ref={menuButtonRef}
          type="button"
          className={styles.menuButton}
          onClick={onOpenSidebar}
          aria-label="Open workspace navigation"
          aria-expanded={isSidebarOpen}
          aria-controls="workspace-sidebar"
        >
          <MenuIcon />
        </button>
        <div className={styles.dateChip}>
          <span className={styles.todayDot} aria-hidden="true" />
          <span className={styles.datePrefix}>10:00 AM Standup ·</span>
          <strong>{todayFormatted}</strong>
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.stateGroup} role="group" aria-label="Dataset state preview">
          {STATE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`${styles.stateButton} ${
                datasetState === opt.id ? styles.stateButtonActive : ''
              }`}
              onClick={() => onChangeDatasetState(opt.id)}
              aria-pressed={datasetState === opt.id}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={styles.themeButton}
          onClick={(event) => onToggleTheme(event)}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        >
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          <span className={styles.themeLabel}>{theme === 'light' ? 'Dark' : 'Light'}</span>
        </button>
      </div>
    </header>
  );
}
