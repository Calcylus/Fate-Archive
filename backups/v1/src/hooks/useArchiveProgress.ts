import { useCallback, useEffect, useRef, useState } from 'react';
import { FATE_ENTRIES } from '../data/fateEntries';

export const STORAGE_KEY = 'fateArchiveV1';

export interface ArchiveState {
  done: number[];
  started: number | null;
  activeMs: number;
  running: boolean;
  lastTick: number | null;
}

function loadInitialState(): ArchiveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ArchiveState>;
      const done = Array.isArray(parsed.done)
        ? parsed.done.filter((n): n is number => typeof n === 'number' && n >= 0 && n < FATE_ENTRIES.length)
        : [];
      const started = typeof parsed.started === 'number' ? parsed.started : Date.now();
      const activeMs = typeof parsed.activeMs === 'number' && parsed.activeMs >= 0 ? parsed.activeMs : 0;
      const isComplete = done.length >= FATE_ENTRIES.length;
      return {
        done,
        started,
        activeMs,
        running: !isComplete && document.visibilityState === 'visible',
        lastTick: !isComplete && document.visibilityState === 'visible' ? Date.now() : null,
      };
    }
  } catch {
    // Fallback to clean initial state if localStorage is malformed
  }

  const now = Date.now();
  return {
    done: [],
    started: now,
    activeMs: 0,
    running: document.visibilityState === 'visible',
    lastTick: document.visibilityState === 'visible' ? now : null,
  };
}

function persistState(state: ArchiveState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatActiveTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

export function formatCalendarDuration(ms: number): string {
  const mins = Math.max(0, Math.floor(ms / 60000));
  const daysTotal = Math.floor(mins / 1440);
  const months = Math.floor(daysTotal / 30);
  const remDays = daysTotal % 30;
  const hours = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  return `${months} months · ${remDays} days · ${hours} hours · ${m} minutes`;
}

export function useArchiveProgress() {
  const [state, setState] = useState<ArchiveState>(() => loadInitialState());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [toast, setToast] = useState<string | null>(null);
  const tickAnchorRef = useRef<number | null>(
    document.visibilityState === 'visible' ? Date.now() : null
  );
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  // Persist initial state immediately so started timestamp is protected on first load
  useEffect(() => {
    persistState(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Automatic active-time tracking: runs while page is visible & journey is not complete
  useEffect(() => {
    const flushElapsed = (keepRunning: boolean) => {
      const now = Date.now();
      setNowMs(now);
      setState((prev) => {
        if (prev.done.length >= FATE_ENTRIES.length) {
          tickAnchorRef.current = null;
          const finished = { ...prev, running: false, lastTick: null };
          persistState(finished);
          return finished;
        }
        let delta = 0;
        if (prev.running && tickAnchorRef.current !== null) {
          delta = Math.max(0, Math.min(now - tickAnchorRef.current, 10000));
        }
        tickAnchorRef.current = keepRunning ? now : null;
        const next: ArchiveState = {
          ...prev,
          activeMs: prev.activeMs + delta,
          running: keepRunning,
          lastTick: keepRunning ? now : null,
        };
        persistState(next);
        return next;
      });
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushElapsed(false);
      } else {
        tickAnchorRef.current = Date.now();
        setState((prev) => {
          if (prev.done.length >= FATE_ENTRIES.length) return prev;
          const next: ArchiveState = {
            ...prev,
            running: true,
            lastTick: Date.now(),
          };
          persistState(next);
          return next;
        });
      }
    };

    const handlePageHide = () => {
      flushElapsed(false);
    };

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        flushElapsed(true);
      }
    }, 1000);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, []);

  const completeEntry = useCallback((index: number) => {
    setState((prev) => {
      // Preserve strict sequential unlocking rule
      if (index !== prev.done.length || prev.done.includes(index)) {
        return prev;
      }
      const nextDone = [...prev.done, index];
      const isNowComplete = nextDone.length >= FATE_ENTRIES.length;
      const now = Date.now();
      let delta = 0;
      if (prev.running && tickAnchorRef.current !== null) {
        delta = Math.max(0, Math.min(now - tickAnchorRef.current, 10000));
      }
      tickAnchorRef.current = isNowComplete ? null : now;
      const next: ArchiveState = {
        done: nextDone,
        started: prev.started ?? now,
        activeMs: prev.activeMs + delta,
        running: !isNowComplete && document.visibilityState === 'visible',
        lastTick: !isNowComplete && document.visibilityState === 'visible' ? now : null,
      };
      persistState(next);
      return next;
    });
  }, []);

  const exportProgress = useCallback(() => {
    const payload = JSON.stringify({ ...state, version: 1 }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fate-archive-progress.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Progress exported as fate-archive-progress.json');
  }, [state, showToast]);

  const shareProgress = useCallback(async () => {
    const pct = Math.round((state.done.length / FATE_ENTRIES.length) * 100);
    const text = `I’m exploring the Fate multiverse with Fate Archive! Progress: ${state.done.length}/${FATE_ENTRIES.length} (${pct}%).`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Fate Archive', text, url: window.location.href });
        return;
      } catch {
        // User cancelled or share unsupported in frame; fall back to clipboard
      }
    }
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${text} ${window.location.href}`);
        showToast('Progress summary copied to clipboard.');
        return;
      } catch {
        // Fallback below
      }
    }
    showToast(text);
  }, [state.done.length, showToast]);

  const totalCount = FATE_ENTRIES.length;
  const doneCount = state.done.length;
  const percent = Math.round((doneCount / totalCount) * 100);
  const currentUnlockedIndex = Math.min(doneCount, totalCount - 1);
  const isJourneyComplete = doneCount >= totalCount;
  const elapsedCalendarMs = state.started ? Math.max(0, nowMs - state.started) : 0;

  return {
    state,
    doneCount,
    totalCount,
    percent,
    currentUnlockedIndex,
    isJourneyComplete,
    elapsedCalendarMs,
    toast,
    showToast,
    completeEntry,
    exportProgress,
    shareProgress,
  };
}
