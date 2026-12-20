import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CHILDREN_BY_PARENT_ID,
  ENTRY_BY_ID,
  FATE_ENTRIES,
  LEGACY_INDEX_TO_ID,
  SEQUENTIAL_ENTRIES,
  SEQUENTIAL_INDEX_BY_ID,
  TRACKABLE_CONFIRMED_IDS,
} from '../data/fateEntries';

export const STORAGE_KEY = 'fateArchiveV1';
export const BACKUP_STORAGE_KEY = 'fateArchiveV1_backup';

export interface LegacyBackupRecord {
  done: unknown[];
  migratedAt: number;
  raw?: string;
}

export interface ArchiveState {
  version: 2;
  /** Canonical ID-based completion records */
  doneIds: string[];
  /** Preserved copy of legacy numeric indexes for backward safety */
  done: number[];
  /** Any legacy or malformed entries preserved rather than silently discarded */
  unmatchedLegacy: unknown[];
  /** Pre-migration backup snapshot if upgraded from v1 */
  legacyBackup: LegacyBackupRecord | null;
  started: number | null;
  activeMs: number;
  running: boolean;
  lastTick: number | null;
}

const VALID_IDS = new Set(FATE_ENTRIES.map((e) => e.id));

/**
 * Pure migration helper (also exported for automated verification tests).
 * Converts a raw parsed localStorage/JSON object (v1 or v2) into a safe ArchiveState
 * without resetting progress or silently discarding malformed/unmatched values.
 */
export function migrateArchivePayload(
  rawObj: unknown,
  rawString?: string,
  now: number = Date.now()
): { state: ArchiveState; migratedFromV1: boolean; migratedCount: number; unmatchedCount: number } {
  const safeBase: ArchiveState = {
    version: 2,
    doneIds: [],
    done: [],
    unmatchedLegacy: [],
    legacyBackup: null,
    started: now,
    activeMs: 0,
    running: typeof document !== 'undefined' ? document.visibilityState === 'visible' : false,
    lastTick:
      typeof document !== 'undefined' && document.visibilityState === 'visible' ? now : null,
  };

  if (!rawObj || typeof rawObj !== 'object') {
    return {
      state: {
        ...safeBase,
        unmatchedLegacy: rawString ? [{ rawUnparsed: rawString }] : [],
      },
      migratedFromV1: false,
      migratedCount: 0,
      unmatchedCount: rawString ? 1 : 0,
    };
  }

  const parsed = rawObj as Record<string, unknown>;
  const started = typeof parsed.started === 'number' && Number.isFinite(parsed.started) ? parsed.started : now;
  const activeMs =
    typeof parsed.activeMs === 'number' && Number.isFinite(parsed.activeMs) && parsed.activeMs >= 0
      ? parsed.activeMs
      : 0;

  const doneIdSet = new Set<string>();
  const validLegacyNums: number[] = [];
  const unmatched: unknown[] = Array.isArray(parsed.unmatchedLegacy)
    ? [...parsed.unmatchedLegacy]
    : [];

  let migratedFromV1 = false;
  let migratedCount = 0;

  // Read canonical v2 doneIds if present
  if (Array.isArray(parsed.doneIds)) {
    for (const item of parsed.doneIds) {
      if (typeof item === 'string' && VALID_IDS.has(item)) {
        doneIdSet.add(item);
      } else {
        unmatched.push({ source: 'doneIds', value: item });
      }
    }
  }

  // Read and migrate legacy numeric done[] array (if v1 or mixed payload)
  const hadLegacyDone = Array.isArray(parsed.done);
  if (hadLegacyDone) {
    const rawDone = parsed.done as unknown[];
    const needsMigration = !Array.isArray(parsed.doneIds);
    if (needsMigration) {
      migratedFromV1 = true;
    }

    for (const item of rawDone) {
      if (typeof item === 'number' && Number.isInteger(item)) {
        const mappedId = LEGACY_INDEX_TO_ID[item];
        if (mappedId && VALID_IDS.has(mappedId)) {
          validLegacyNums.push(item);
          if (!doneIdSet.has(mappedId)) {
            doneIdSet.add(mappedId);
            if (needsMigration) migratedCount += 1;
          }
        } else {
          unmatched.push({ source: 'legacyDoneIndex', value: item });
        }
      } else {
        unmatched.push({ source: 'legacyDoneMalformed', value: item });
      }
    }
  }

  const existingBackup =
    parsed.legacyBackup && typeof parsed.legacyBackup === 'object'
      ? (parsed.legacyBackup as LegacyBackupRecord)
      : null;

  const legacyBackup: LegacyBackupRecord | null =
    migratedFromV1 && hadLegacyDone
      ? {
          done: [...(parsed.done as unknown[])],
          migratedAt: now,
          raw: rawString,
        }
      : existingBackup;

  const doneIds = Array.from(doneIdSet);
  const confirmedCompleted = doneIds.filter((id) => TRACKABLE_CONFIRMED_IDS.has(id)).length;
  const isComplete = confirmedCompleted >= TRACKABLE_CONFIRMED_IDS.size;
  const isVisible = typeof document !== 'undefined' && document.visibilityState === 'visible';

  return {
    state: {
      version: 2,
      doneIds,
      done: validLegacyNums,
      unmatchedLegacy: unmatched,
      legacyBackup,
      started,
      activeMs,
      running: !isComplete && isVisible,
      lastTick: !isComplete && isVisible ? now : null,
    },
    migratedFromV1,
    migratedCount,
    unmatchedCount: unmatched.length,
  };
}

function loadInitialState(): { state: ArchiveState; migrationNotice: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        // Malformed JSON: preserve raw backup before creating clean state
        try {
          if (!localStorage.getItem(BACKUP_STORAGE_KEY)) {
            localStorage.setItem(BACKUP_STORAGE_KEY, raw);
          }
        } catch {
          // Ignore storage quota error
        }
        const fallback = migrateArchivePayload(null, raw);
        return {
          state: fallback.state,
          migrationNotice: 'Saved data could not be parsed; a raw backup was saved safely.',
        };
      }

      const result = migrateArchivePayload(parsed, raw);

      // Save untouched pre-migration snapshot once before overwriting storage key
      if (result.migratedFromV1) {
        try {
          if (!localStorage.getItem(BACKUP_STORAGE_KEY)) {
            localStorage.setItem(BACKUP_STORAGE_KEY, raw);
          }
        } catch {
          // Ignore storage quota error
        }
      }

      const migrationNotice = result.migratedFromV1
        ? `Migrated ${result.migratedCount} saved entries from v1 to permanent IDs${
            result.unmatchedCount > 0 ? ` (${result.unmatchedCount} unmatched preserved)` : ''
          }.`
        : null;

      return { state: result.state, migrationNotice };
    }
  } catch {
    // localStorage inaccessible
  }

  return { state: migrateArchivePayload(null).state, migrationNotice: null };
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
  const initialRef = useRef<{ state: ArchiveState; migrationNotice: string | null } | null>(null);
  if (initialRef.current === null) {
    initialRef.current = loadInitialState();
  }

  const [state, setState] = useState<ArchiveState>(initialRef.current.state);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [toast, setToast] = useState<string | null>(initialRef.current.migrationNotice);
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
    }, 3600);
  }, []);

  // Persist initial migrated state immediately so permanent IDs & backup metadata are protected
  useEffect(() => {
    persistState(state);
    if (initialRef.current?.migrationNotice) {
      toastTimerRef.current = window.setTimeout(() => setToast(null), 5000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalCount = FATE_ENTRIES.length;
  const confirmedTotalCount = TRACKABLE_CONFIRMED_IDS.size;

  const doneIdSet = useMemo(() => new Set(state.doneIds), [state.doneIds]);
  const doneCount = state.doneIds.length;
  const confirmedDoneCount = useMemo(
    () => state.doneIds.filter((id) => TRACKABLE_CONFIRMED_IDS.has(id)).length,
    [state.doneIds]
  );

  // Automatic active-time tracking: runs while page is visible & confirmed archive is not complete
  useEffect(() => {
    const flushElapsed = (keepRunning: boolean) => {
      const now = Date.now();
      setNowMs(now);
      setState((prev) => {
        const doneConfirmed = prev.doneIds.filter((id) => TRACKABLE_CONFIRMED_IDS.has(id)).length;
        if (doneConfirmed >= confirmedTotalCount) {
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
          const doneConfirmed = prev.doneIds.filter((id) => TRACKABLE_CONFIRMED_IDS.has(id)).length;
          if (doneConfirmed >= confirmedTotalCount) return prev;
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
  }, [confirmedTotalCount]);

  /** Canonical sequential frontier index in Story Chronology order (first incomplete top-level entry). */
  const frontierIndex = useMemo(() => {
    const idx = SEQUENTIAL_ENTRIES.findIndex((entry) => !doneIdSet.has(entry.id));
    return idx === -1 ? SEQUENTIAL_ENTRIES.length : idx;
  }, [doneIdSet]);

  const currentUnlockedEntry = SEQUENTIAL_ENTRIES[frontierIndex] ?? null;

  const sequentialDoneCount = useMemo(
    () => SEQUENTIAL_ENTRIES.filter((entry) => doneIdSet.has(entry.id)).length,
    [doneIdSet]
  );

  /**
   * Strict sequential unlocking check:
   * - Completed entries remain accessible for review.
   * - Only the single current frontier entry in Story Chronology is newly unlocked.
   * - Child entries inherit unlock status from their parent collection so users can track them inside it.
   */
  const isEntryUnlocked = useCallback(
    (id: string): boolean => {
      const entry = ENTRY_BY_ID.get(id);
      if (!entry) return false;
      if (entry.parentId) {
        return isEntryUnlocked(entry.parentId);
      }
      if (doneIdSet.has(id)) return true;
      return currentUnlockedEntry?.id === id;
    },
    [doneIdSet, currentUnlockedEntry]
  );

  /**
   * Toggle completion by permanent entry ID, strictly respecting sequential unlock rules.
   * Returns `{ ok: boolean; reason?: 'locked'; completed: boolean; nextEntryId: string | null }`.
   */
  const toggleEntry = useCallback(
    (
      id: string
    ): { ok: boolean; reason?: 'locked'; completed: boolean; nextEntryId: string | null } => {
      const entry = ENTRY_BY_ID.get(id);
      if (!entry) {
        return { ok: false, completed: false, nextEntryId: null };
      }

      const exists = doneIdSet.has(id);
      if (!exists && !isEntryUnlocked(id)) {
        return { ok: false, reason: 'locked', completed: false, nextEntryId: null };
      }

      let completed = false;
      let nextEntryId: string | null = null;

      setState((prev) => {
        const alreadyDone = prev.doneIds.includes(id);
        if (!alreadyDone) {
          // Double-check against latest state snapshot
          const prevDoneSet = new Set(prev.doneIds);
          const checkUnlocked = (targetId: string): boolean => {
            const target = ENTRY_BY_ID.get(targetId);
            if (!target) return false;
            if (target.parentId) return checkUnlocked(target.parentId);
            if (prevDoneSet.has(targetId)) return true;
            const firstIncomplete = SEQUENTIAL_ENTRIES.find((e) => !prevDoneSet.has(e.id));
            return firstIncomplete?.id === targetId;
          };
          if (!checkUnlocked(id)) {
            return prev;
          }
        }

        const nextDoneIds = alreadyDone
          ? prev.doneIds.filter((item) => item !== id)
          : [...prev.doneIds, id];
        completed = !alreadyDone;

        if (completed && !entry.parentId) {
          const nextDoneSet = new Set(nextDoneIds);
          const nextFrontier = SEQUENTIAL_ENTRIES.find((e) => !nextDoneSet.has(e.id));
          nextEntryId = nextFrontier?.id ?? null;
        }

        const now = Date.now();
        let delta = 0;
        if (prev.running && tickAnchorRef.current !== null) {
          delta = Math.max(0, Math.min(now - tickAnchorRef.current, 10000));
        }

        const doneConfirmed = nextDoneIds.filter((entryId) =>
          TRACKABLE_CONFIRMED_IDS.has(entryId)
        ).length;
        const isNowComplete = doneConfirmed >= confirmedTotalCount;
        tickAnchorRef.current = isNowComplete ? null : now;

        const next: ArchiveState = {
          ...prev,
          doneIds: nextDoneIds,
          started: prev.started ?? now,
          activeMs: prev.activeMs + delta,
          running: !isNowComplete && document.visibilityState === 'visible',
          lastTick: !isNowComplete && document.visibilityState === 'visible' ? now : null,
        };
        persistState(next);
        return next;
      });

      // Compute synchronous nextEntryId for immediate modal navigation
      if (!exists) {
        completed = true;
        if (!entry.parentId) {
          const simulated = new Set(doneIdSet);
          simulated.add(id);
          const nextFrontier = SEQUENTIAL_ENTRIES.find((e) => !simulated.has(e.id));
          nextEntryId = nextFrontier?.id ?? null;
        }
      }

      return { ok: true, completed, nextEntryId };
    },
    [confirmedTotalCount, doneIdSet, isEntryUnlocked]
  );

  /** Calculate child completion progress for expandable collection cards. */
  const getCollectionStats = useCallback(
    (parentId: string) => {
      const children = CHILDREN_BY_PARENT_ID.get(parentId) ?? [];
      const done = children.filter((child) => doneIdSet.has(child.id)).length;
      return { done, total: children.length };
    },
    [doneIdSet]
  );

  /** Sequential next unlocked entry (same as currentUnlockedEntry) */
  const nextRecommendedEntry = currentUnlockedEntry;

  const getSequenceNumber = useCallback((id: string): number | null => {
    const idx = SEQUENTIAL_INDEX_BY_ID.get(id);
    return idx === undefined ? null : idx + 1;
  }, []);

  const exportProgress = useCallback(() => {
    const payload = JSON.stringify(
      {
        ...state,
        exportedAt: new Date().toISOString(),
        schema: 'fateArchiveV2',
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fate-archive-progress.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Progress exported as fate-archive-progress.json');
  }, [state, showToast]);

  const hasLegacyBackup = useMemo(() => {
    try {
      return Boolean(state.legacyBackup || localStorage.getItem(BACKUP_STORAGE_KEY));
    } catch {
      return Boolean(state.legacyBackup);
    }
  }, [state.legacyBackup]);

  const downloadLegacyBackup = useCallback(() => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(BACKUP_STORAGE_KEY);
    } catch {
      raw = null;
    }
    const content = raw ?? (state.legacyBackup ? JSON.stringify(state.legacyBackup, null, 2) : null);
    if (!content) {
      showToast('No legacy backup found on this device.');
      return;
    }
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fate-archive-v1-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Pre-migration v1 backup downloaded.');
  }, [state.legacyBackup, showToast]);

  const importProgress = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed: unknown = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object') {
          showToast('Import failed: invalid archive JSON format.');
          return;
        }
        // Snapshot current save before importing
        try {
          const currentRaw = localStorage.getItem(STORAGE_KEY);
          if (currentRaw) {
            localStorage.setItem(BACKUP_STORAGE_KEY, currentRaw);
          }
        } catch {
          // Ignore quota error
        }
        const migrated = migrateArchivePayload(parsed, text);
        setState(migrated.state);
        persistState(migrated.state);
        showToast(
          `Imported ${migrated.state.doneIds.length} completed entries${
            migrated.migratedFromV1 ? ' (upgraded from v1)' : ''
          }${migrated.unmatchedCount > 0 ? ` · ${migrated.unmatchedCount} unmatched preserved` : ''}.`
        );
      } catch {
        showToast('Import failed: file is not valid JSON.');
      }
    },
    [showToast]
  );

  const shareProgress = useCallback(async () => {
    const pct =
      confirmedTotalCount > 0 ? Math.round((confirmedDoneCount / confirmedTotalCount) * 100) : 0;
    const text = `I’m exploring the Fate & Type-Moon multiverse with Fate Archive! Progress: ${confirmedDoneCount}/${confirmedTotalCount} confirmed entries (${pct}%).`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Fate Archive', text, url: window.location.href });
        return;
      } catch {
        // Fallback below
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
  }, [confirmedDoneCount, confirmedTotalCount, showToast]);

  const percent =
    confirmedTotalCount > 0 ? Math.round((confirmedDoneCount / confirmedTotalCount) * 100) : 0;
  const isJourneyComplete = confirmedTotalCount > 0 && confirmedDoneCount >= confirmedTotalCount;
  const elapsedCalendarMs = state.started ? Math.max(0, nowMs - state.started) : 0;

  return {
    state,
    doneIdSet,
    doneCount,
    confirmedDoneCount,
    totalCount,
    confirmedTotalCount,
    sequentialTotalCount: SEQUENTIAL_ENTRIES.length,
    sequentialDoneCount,
    frontierIndex,
    currentUnlockedEntry,
    percent,
    nextRecommendedEntry,
    isJourneyComplete,
    elapsedCalendarMs,
    hasLegacyBackup,
    toast,
    showToast,
    isEntryUnlocked,
    getSequenceNumber,
    toggleEntry,
    getCollectionStats,
    exportProgress,
    downloadLegacyBackup,
    importProgress,
    shareProgress,
  };
}
