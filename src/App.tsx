import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Download,
  ExternalLink,
  Filter,
  History,
  Lock,
  Search,
  Share2,
  Upload,
  X,
} from 'lucide-react';
import { CelebrationBanner } from './components/CelebrationBanner';
import { EntryCard } from './components/EntryCard';
import { EntryDetailModal } from './components/EntryDetailModal';
import { FateArchiveLogo } from './components/FateArchiveLogo';
import {
  CHILDREN_BY_PARENT_ID,
  ENTRY_BY_ID,
  FATE_ENTRIES,
  LEGAL_SOURCES,
  type ContinuityId,
  type FateEntry,
  type FranchiseGroup,
  type MediaFormatLabel,
  type PriorityTier,
  type SortViewMode,
  type VerificationStatus,
} from './data/fateEntries';
import {
  formatActiveTime,
  formatCalendarDuration,
  useArchiveProgress,
} from './hooks/useArchiveProgress';

const SECTIONS = Array.from(new Set(FATE_ENTRIES.map((e) => e.section)));
const FRANCHISES: FranchiseGroup[] = Array.from(new Set(FATE_ENTRIES.map((e) => e.franchise)));
const CONTINUITIES: ContinuityId[] = Array.from(new Set(FATE_ENTRIES.map((e) => e.continuity)));
const FORMATS: MediaFormatLabel[] = Array.from(
  new Set(FATE_ENTRIES.flatMap((e) => e.mediaAvailability.map((m) => m.label)))
).sort();
const YEARS = Array.from(
  new Set(FATE_ENTRIES.map((e) => e.releaseYear).filter((y): y is number => y !== null))
).sort((a, b) => b - a);

const VIEW_MODES: { id: SortViewMode; label: string }[] = [
  { id: 'story', label: 'Story Chronology' },
  { id: 'recommended', label: 'Recommended Order' },
  { id: 'release', label: 'Release Order' },
  { id: 'continuity', label: 'Continuity View' },
];

const STORY_ERA_BANDS: { key: string; title: string; maxOrder: number }[] = [
  {
    key: 'era-ancient',
    title: 'Ancient & Historical Era · 5th c. – 1945',
    maxOrder: 99,
  },
  {
    key: 'era-1994',
    title: '1994–2004 · Fourth Holy Grail War & Clock Tower (Before Stay Night)',
    maxOrder: 199,
  },
  {
    key: 'era-2004',
    title: '2004–2007 · Fifth Holy Grail War & Sequels',
    maxOrder: 399,
  },
  {
    key: 'era-alternate',
    title: 'Alternate Grail Wars & Future Timelines',
    maxOrder: 899,
  },
  {
    key: 'era-prisma',
    title: 'Prisma☆Illya Parallel World',
    maxOrder: 1999,
  },
  {
    key: 'era-extra',
    title: 'EXTRA / Moon Cell · 2030s',
    maxOrder: 2999,
  },
  {
    key: 'era-fgo',
    title: 'Fate/Grand Order · 2010–2025+',
    maxOrder: 4999,
  },
  {
    key: 'era-typemoon',
    title: 'Wider Type-Moon · Separate Worlds',
    maxOrder: 8999,
  },
  {
    key: 'era-bonus',
    title: 'Comedy, Fighting Games & Promotional Animation',
    maxOrder: Number.POSITIVE_INFINITY,
  },
];

function shortSectionLabel(section: string): string {
  const parts = section.split('·');
  if (parts.length < 2) return section;
  const numeral = parts[0].trim();
  const label = parts[1].trim().split('/')[0].trim();
  return `${numeral} · ${label}`;
}

export default function App() {
  const {
    state,
    doneIdSet,
    doneCount,
    confirmedDoneCount,
    totalCount,
    confirmedTotalCount,
    sequentialTotalCount,
    sequentialDoneCount,
    frontierIndex,
    currentUnlockedEntry,
    percent,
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
  } = useArchiveProgress();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<SortViewMode>('story');
  const [activeSection, setActiveSection] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterFranchise, setFilterFranchise] = useState<string>('ALL');
  const [filterContinuity, setFilterContinuity] = useState<string>('ALL');
  const [filterFormat, setFilterFormat] = useState<string>('ALL');
  const [filterYear, setFilterYear] = useState<string>('ALL');
  const [filterPriority, setFilterPriority] = useState<string>('ALL');
  const [filterVerification, setFilterVerification] = useState<string>('ALL');
  const [expandedParents, setExpandedParents] = useState<Set<string>>(() => new Set());

  const activeFilterCount = [
    filterFranchise,
    filterContinuity,
    filterFormat,
    filterYear,
    filterPriority,
    filterVerification,
  ].filter((v) => v !== 'ALL').length;

  const selectedEntry = selectedId ? ENTRY_BY_ID.get(selectedId) ?? null : null;

  const matchesSearchAndFilters = (entry: FateEntry, q: string) => {
    if (activeSection !== 'ALL' && entry.section !== activeSection) return false;
    if (filterFranchise !== 'ALL' && entry.franchise !== filterFranchise) return false;
    if (filterContinuity !== 'ALL' && entry.continuity !== filterContinuity) return false;
    if (
      filterFormat !== 'ALL' &&
      !entry.mediaAvailability.some((m) => m.label === (filterFormat as MediaFormatLabel))
    ) {
      return false;
    }
    if (filterYear !== 'ALL') {
      if (filterYear === 'PENDING' && entry.releaseYear !== null) return false;
      if (filterYear !== 'PENDING' && String(entry.releaseYear) !== filterYear) return false;
    }
    if (filterPriority !== 'ALL' && entry.priority !== (filterPriority as PriorityTier)) {
      return false;
    }
    if (
      filterVerification !== 'ALL' &&
      entry.verificationStatus !== (filterVerification as VerificationStatus)
    ) {
      return false;
    }
    if (!q) return true;
    const inName = entry.name.toLowerCase().includes(q);
    const inJp = entry.japaneseTitle?.toLowerCase().includes(q) ?? false;
    const inAlt = entry.alternateTitles?.some((a) => a.toLowerCase().includes(q)) ?? false;
    const inDesc = entry.desc.toLowerCase().includes(q);
    const inEra = entry.storyEra.toLowerCase().includes(q);
    const inChars = entry.characters.some((c) => c.name.toLowerCase().includes(q));
    return inName || inJp || inAlt || inDesc || inEra || inChars;
  };

  // Top-level entries filtered and grouped according to active view mode.
  // When searching or applying specific filters, child entries matching directly also appear.
  const { groupedSections, flatOrderedEntries } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const isNarrowed = Boolean(q) || activeFilterCount > 0;

    const pool = FATE_ENTRIES.filter((entry) => {
      // Keep children tucked inside expandable parent collections during default browsing
      if (entry.parentId && !isNarrowed) return false;
      return matchesSearchAndFilters(entry, q);
    });

    const sortEntries = (list: FateEntry[]) => {
      const copy = [...list];
      if (viewMode === 'story') {
        return copy.sort((a, b) => a.storyOrder - b.storyOrder || a.name.localeCompare(b.name));
      }
      if (viewMode === 'release') {
        return copy.sort((a, b) => {
          const ay = a.releaseYear ?? 9999;
          const by = b.releaseYear ?? 9999;
          if (ay !== by) return ay - by;
          return a.releaseDate.localeCompare(b.releaseDate);
        });
      }
      // recommended or continuity default sort
      return copy.sort((a, b) => a.recommendedOrder - b.recommendedOrder);
    };

    const grouped: { key: string; title: string; items: FateEntry[] }[] = [];

    if (viewMode === 'continuity') {
      for (const continuity of CONTINUITIES) {
        const items = sortEntries(pool.filter((e) => e.continuity === continuity));
        if (items.length > 0) {
          grouped.push({ key: continuity, title: continuity, items });
        }
      }
    } else if (viewMode === 'release') {
      const buckets = new Map<string, FateEntry[]>();
      for (const item of sortEntries(pool)) {
        const label = item.releaseYear ? String(item.releaseYear) : 'Release Date Pending';
        const list = buckets.get(label) ?? [];
        list.push(item);
        buckets.set(label, list);
      }
      for (const [label, items] of buckets.entries()) {
        grouped.push({ key: label, title: label, items });
      }
    } else if (viewMode === 'story') {
      // True global in-universe Story Chronology sorted across all sections
      const sortedGlobal = sortEntries(pool);
      for (const band of STORY_ERA_BANDS) {
        const prevMax =
          STORY_ERA_BANDS[STORY_ERA_BANDS.indexOf(band) - 1]?.maxOrder ?? Number.NEGATIVE_INFINITY;
        const items = sortedGlobal.filter(
          (e) => e.storyOrder > prevMax && e.storyOrder <= band.maxOrder
        );
        if (items.length > 0) {
          grouped.push({ key: band.key, title: band.title, items });
        }
      }
    } else {
      for (const sec of SECTIONS) {
        const items = sortEntries(pool.filter((e) => e.section === sec));
        if (items.length > 0) {
          grouped.push({ key: sec, title: sec, items });
        }
      }
    }

    return {
      groupedSections: grouped,
      flatOrderedEntries: grouped.flatMap((g) => g.items),
    };
  }, [
    viewMode,
    activeSection,
    searchQuery,
    filterFranchise,
    filterContinuity,
    filterFormat,
    filterYear,
    filterPriority,
    filterVerification,
    activeFilterCount,
  ]);

  const { prevEntry, nextEntry } = useMemo(() => {
    if (!selectedEntry) return { prevEntry: null, nextEntry: null };
    const idx = flatOrderedEntries.findIndex((e) => e.id === selectedEntry.id);
    if (idx === -1) return { prevEntry: null, nextEntry: null };
    return {
      prevEntry: idx > 0 ? flatOrderedEntries[idx - 1] : null,
      nextEntry: idx < flatOrderedEntries.length - 1 ? flatOrderedEntries[idx + 1] : null,
    };
  }, [selectedEntry, flatOrderedEntries]);

  const handleLockedTap = () => {
    if (!currentUnlockedEntry) return;
    showToast(
      `Locked — complete #${frontierIndex + 1} (${currentUnlockedEntry.name}) first.`
    );
  };

  const handleOpenById = (id: string) => {
    if (!isEntryUnlocked(id)) {
      handleLockedTap();
      return;
    }
    setSelectedId(id);
  };

  const toggleExpandParent = (parentId: string) => {
    if (!isEntryUnlocked(parentId)) {
      handleLockedTap();
      return;
    }
    setExpandedParents((prev) => {
      const next = new Set(prev);
      if (next.has(parentId)) next.delete(parentId);
      else next.add(parentId);
      return next;
    });
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setActiveSection('ALL');
    setFilterFranchise('ALL');
    setFilterContinuity('ALL');
    setFilterFormat('ALL');
    setFilterYear('ALL');
    setFilterPriority('ALL');
    setFilterVerification('ALL');
  };

  const handleToggleFromUI = (id: string) => {
    const entry = ENTRY_BY_ID.get(id);
    if (!entry) return;
    const result = toggleEntry(id);
    if (!result.ok && result.reason === 'locked') {
      handleLockedTap();
      return;
    }
    showToast(result.completed ? `Completed: ${entry.name}` : `Removed completion: ${entry.name}`);
  };

  const handleCompleteAndAdvance = (id: string) => {
    const entry = ENTRY_BY_ID.get(id);
    if (!entry) return;
    const result = toggleEntry(id);
    if (!result.ok && result.reason === 'locked') {
      handleLockedTap();
      return;
    }
    if (result.completed) {
      if (result.nextEntryId) {
        const nextEntry = ENTRY_BY_ID.get(result.nextEntryId);
        setSelectedId(result.nextEntryId);
        showToast(
          nextEntry
            ? `Completed! Unlocked #${(getSequenceNumber(nextEntry.id) ?? frontierIndex + 2)}: ${nextEntry.name}`
            : `Completed: ${entry.name}`
        );
      } else {
        showToast(`Completed: ${entry.name}`);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void importProgress(file);
    }
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_78%_-10%,#252c4f_0%,transparent_44%),linear-gradient(165deg,#080c18_0%,#0f162a_58%,#070b15_100%)] text-[#f4f5fb] flex flex-col">
      {/* Hidden JSON import input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Import Fate Archive JSON save"
      />

      {/* Compact Sticky Mobile & Desktop Top Bar (<= 56px) */}
      <header className="sticky top-0 z-30 h-14 bg-[#080c18]/90 backdrop-blur-md border-b border-[#1f2944]">
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2">
          <a
            href="#top"
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8bd69] rounded-lg shrink-0"
          >
            <FateArchiveLogo compact />
          </a>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={shareProgress}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-[#141c33] border border-[#293657] text-xs font-semibold text-[#d7deef] hover:bg-[#1c2645] whitespace-nowrap cursor-pointer"
              aria-label="Share progress"
            >
              <Share2 className="w-3.5 h-3.5 text-[#e8bd69]" aria-hidden="true" />
              <span className="hidden sm:inline">Share</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-[#141c33] border border-[#293657] text-xs font-semibold text-[#d7deef] hover:bg-[#1c2645] whitespace-nowrap cursor-pointer"
              aria-label="Import JSON progress"
            >
              <Upload className="w-3.5 h-3.5 text-[#9db5e8]" aria-hidden="true" />
              <span className="hidden sm:inline">Import</span>
            </button>
            <button
              type="button"
              onClick={exportProgress}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-[#141c33] border border-[#293657] text-xs font-semibold text-[#d7deef] hover:bg-[#1c2645] whitespace-nowrap cursor-pointer"
              aria-label="Export JSON progress"
            >
              <Download className="w-3.5 h-3.5 text-[#7ed6dc]" aria-hidden="true" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Hero & Recommended Frontier */}
        <section className="rounded-2xl bg-gradient-to-br from-[#151e36] via-[#11182c] to-[#0c1121] border border-[#283454] p-5 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3.5 max-w-2xl">
              <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#e8bd69]">
                DEFINITIVE FATE &amp; TYPE-MOON MULTIMEDIA ARCHIVE
              </div>
              <FateArchiveLogo showTagline />
              <p className="text-sm sm:text-base text-[#b3bdd4] leading-relaxed">
                Complete catalogue preserving all 53 original entries alongside verified TV anime,
                films, OVAs, ONAs, specials, recaps, comedy shorts, openings, and FGO promotional
                animation — ordered globally by in-universe story chronology with strict sequential
                unlocking.
              </p>
            </div>

            {!isJourneyComplete && currentUnlockedEntry && (
              <div className="lg:w-[380px] shrink-0 rounded-2xl bg-[#0b1020] border border-[#e8bd69]/60 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#e8bd69] uppercase tracking-wider">
                    Currently Unlocked · #{String(frontierIndex + 1).padStart(2, '0')} / {sequentialTotalCount}
                  </span>
                  <span className="font-mono-num text-[#aab3ca]">
                    {currentUnlockedEntry.releaseYear ?? '—'}
                  </span>
                </div>
                <div>
                  <div className="text-base font-bold text-[#f4f5fb] leading-snug line-clamp-2">
                    {currentUnlockedEntry.name}
                  </div>
                  <div className="text-[11px] text-[#9aa5c0] mt-0.5 truncate">
                    {currentUnlockedEntry.storyEra}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenById(currentUnlockedEntry.id)}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl bg-[#e8bd69] text-[#090d1a] text-sm font-bold hover:bg-[#f1cb7d] active:scale-[0.99] transition-all cursor-pointer"
                >
                  <span>
                    {sequentialDoneCount === 0
                      ? 'Begin the journey'
                      : `Continue #${frontierIndex + 1}`}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* 4-Stat Chronicle Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <div className="rounded-xl bg-[#0c1222] border border-[#24304e] p-3.5">
              <div className="font-mono-num text-2xl font-bold text-[#e8bd69]">
                {confirmedDoneCount}
                <span className="text-sm font-medium text-[#8f99b4]"> / {confirmedTotalCount}</span>
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9aa5c0] mt-0.5">
                Confirmed Completed
              </div>
            </div>

            <div className="rounded-xl bg-[#0c1222] border border-[#24304e] p-3.5">
              <div className="font-mono-num text-2xl font-bold text-[#e8bd69]">{percent}%</div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9aa5c0] mt-0.5">
                Confirmed Progress ({totalCount} total)
              </div>
            </div>

            <div className="rounded-xl bg-[#0c1222] border border-[#24304e] p-3.5">
              <div className="font-mono-num text-2xl font-bold text-[#f4f5fb]">
                {formatActiveTime(state.activeMs)}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9aa5c0] mt-0.5 flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#75d6a1] shrink-0" aria-hidden="true" />
                <span>Active Time</span>
              </div>
            </div>

            <div className="rounded-xl bg-[#0c1222] border border-[#24304e] p-3.5">
              <div className="text-xs sm:text-sm font-semibold text-[#f4f5fb] leading-snug tabular-nums">
                {state.started ? formatCalendarDuration(elapsedCalendarMs) : 'Not started'}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9aa5c0] mt-1">
                Time Since Beginning
              </div>
            </div>
          </div>

          {/* Progress Bar + Legacy Backup Control */}
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-[#d7deef] tracking-wide uppercase">Your Archive Progress</span>
              <span className="font-mono-num text-[#e8bd69]">
                {doneCount} / {totalCount} entries marked
              </span>
            </div>
            <div
              className="h-2.5 w-full rounded-full bg-[#222c47] overflow-hidden"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#d8a748] to-[#f4df9e] transition-[width] duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9aa5c0]">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#e8bd69] shrink-0" aria-hidden="true" />
                <span>
                  Sequential lock active — complete each entry in chronological order to unlock the
                  next. Completed entries remain accessible.
                </span>
              </span>
              {hasLegacyBackup && (
                <button
                  type="button"
                  onClick={downloadLegacyBackup}
                  className="inline-flex items-center gap-1 text-[#7ed6dc] hover:text-[#aef1f6] font-semibold cursor-pointer"
                >
                  <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Download v1 backup</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Completion Celebration Screen */}
        {isJourneyComplete && (
          <CelebrationBanner
            totalCount={confirmedTotalCount}
            activeMs={state.activeMs}
            elapsedCalendarMs={elapsedCalendarMs}
            started={state.started}
            onShare={shareProgress}
          />
        )}

        {/* Search, View Modes & Advanced Filters */}
        <section aria-label="Search, view mode and filters" className="space-y-3">
          {/* 4 Chronology View Mode Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {VIEW_MODES.map((mode) => {
              const active = viewMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setViewMode(mode.id)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#e8bd69] text-[#090d1a] border-[#e8bd69]'
                      : 'bg-[#11182c] text-[#b8c1d8] border-[#263252] hover:border-[#495a87]'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          {/* Search Row + Filter Toggle */}
          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#8f99b4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, Japanese/alternate title, era, description or character..."
                aria-label="Search Fate Archive entries"
                className="w-full min-h-[44px] pl-10 pr-9 rounded-xl bg-[#10172b] border border-[#283454] text-sm text-[#f4f5fb] placeholder:text-[#7f8aa8] focus:outline-none focus:border-[#e8bd69]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-[#9aa5c0] hover:text-[#f4f5fb] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                showFilters || activeFilterCount > 0
                  ? 'bg-[#1d2745] border-[#e8bd69]/60 text-[#f3d999]'
                  : 'bg-[#10172b] border-[#283454] text-[#d7deef] hover:border-[#495a87]'
              }`}
            >
              <Filter className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>
          </div>

          {/* Expandable Multi-Filter Panel */}
          {showFilters && (
            <div className="rounded-2xl bg-[#10172b] border border-[#283454] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="space-y-1 text-xs">
                <span className="text-[#9aa5c0] font-semibold">Franchise</span>
                <select
                  value={filterFranchise}
                  onChange={(e) => setFilterFranchise(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#0c1222] border border-[#2a3656] text-xs text-[#f4f5fb] focus:outline-none focus:border-[#e8bd69]"
                >
                  <option value="ALL">All franchises</option>
                  {FRANCHISES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-[#9aa5c0] font-semibold">Continuity</span>
                <select
                  value={filterContinuity}
                  onChange={(e) => setFilterContinuity(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#0c1222] border border-[#2a3656] text-xs text-[#f4f5fb] focus:outline-none focus:border-[#e8bd69]"
                >
                  <option value="ALL">All continuities</option>
                  {CONTINUITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-[#9aa5c0] font-semibold">Format</span>
                <select
                  value={filterFormat}
                  onChange={(e) => setFilterFormat(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#0c1222] border border-[#2a3656] text-xs text-[#f4f5fb] focus:outline-none focus:border-[#e8bd69]"
                >
                  <option value="ALL">All formats</option>
                  {FORMATS.map((fmt) => (
                    <option key={fmt} value={fmt}>
                      {fmt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-[#9aa5c0] font-semibold">Release Year</span>
                <select
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#0c1222] border border-[#2a3656] text-xs text-[#f4f5fb] focus:outline-none focus:border-[#e8bd69]"
                >
                  <option value="ALL">All years</option>
                  {YEARS.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                  <option value="PENDING">Date Pending</option>
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-[#9aa5c0] font-semibold">Priority</span>
                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#0c1222] border border-[#2a3656] text-xs text-[#f4f5fb] focus:outline-none focus:border-[#e8bd69]"
                >
                  <option value="ALL">All priorities</option>
                  <option value="essential">Essential</option>
                  <option value="optional">Optional</option>
                  <option value="bonus">Bonus</option>
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-[#9aa5c0] font-semibold">Verification Status</span>
                <select
                  value={filterVerification}
                  onChange={(e) => setFilterVerification(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#0c1222] border border-[#2a3656] text-xs text-[#f4f5fb] focus:outline-none focus:border-[#e8bd69]"
                >
                  <option value="ALL">All statuses</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="research-pending">Research Pending</option>
                </select>
              </label>

              {activeFilterCount > 0 && (
                <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="min-h-[38px] px-3.5 rounded-xl bg-[#182240] text-xs font-semibold text-[#e8bd69] hover:bg-[#223057] cursor-pointer"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Horizontal Scrollable Section Tabs (includes VIII · Promotional Animation) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            <button
              type="button"
              onClick={() => setActiveSection('ALL')}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                activeSection === 'ALL'
                  ? 'bg-[#202b4b] text-[#f3d999] border-[#e8bd69]/60'
                  : 'bg-[#10172b] text-[#b8c1d8] border-[#263252] hover:border-[#495a87]'
              }`}
            >
              All ({totalCount})
            </button>
            {SECTIONS.map((sec) => {
              const secCount = FATE_ENTRIES.filter((e) => e.section === sec).length;
              const isSelected = activeSection === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setActiveSection(sec)}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#202b4b] text-[#f3d999] border-[#e8bd69]/60'
                      : 'bg-[#10172b] text-[#b8c1d8] border-[#263252] hover:border-[#495a87]'
                  }`}
                >
                  {shortSectionLabel(sec)} ({secCount})
                </button>
              );
            })}
          </div>
        </section>

        {/* Catalogue Cards & Expandable Collections */}
        {groupedSections.length === 0 ? (
          <div className="rounded-2xl bg-[#11182c] border border-[#263252] p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-[#f4f5fb]">
              No entries match your current search or filters.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="min-h-[44px] px-4 rounded-xl bg-[#1d2745] text-xs font-semibold text-[#e8bd69] cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {groupedSections.map(({ key, title, items }) => (
              <section key={key} className="space-y-3">
                <div className="flex items-baseline justify-between gap-2 border-b border-[#1f2944] pb-2">
                  <h2 className="font-display text-sm sm:text-base font-bold tracking-[0.12em] uppercase text-[#e8bd69]">
                    {title}
                  </h2>
                  <span className="font-mono-num text-xs text-[#8f99b4] shrink-0">
                    {items.filter((e) => doneIdSet.has(e.id)).length} / {items.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {items.map((entry) => {
                    const stats = getCollectionStats(entry.id);
                    const hasChildren = stats.total > 0;
                    const isExpanded = expandedParents.has(entry.id);
                    const children = hasChildren ? CHILDREN_BY_PARENT_ID.get(entry.id) ?? [] : [];

                    const entryDone = doneIdSet.has(entry.id);
                    const entryUnlocked = isEntryUnlocked(entry.id);
                    const cardStatus: 'done' | 'current' | 'locked' = entryDone
                      ? 'done'
                      : entryUnlocked
                        ? 'current'
                        : 'locked';
                    const seqNum = getSequenceNumber(entry.id);

                    return (
                      <React.Fragment key={entry.id}>
                        <EntryCard
                          entry={entry}
                          status={cardStatus}
                          sequenceNumber={seqNum}
                          collectionStats={hasChildren ? stats : undefined}
                          isExpanded={isExpanded && entryUnlocked}
                          onSelect={(selected) => handleOpenById(selected.id)}
                          onLockedTap={handleLockedTap}
                          onToggleExpand={toggleExpandParent}
                        />

                        {hasChildren && entryUnlocked && isExpanded && (
                          <div className="col-span-full rounded-2xl bg-[#0b1020] border border-[#24304e] p-3 sm:p-4 space-y-2">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#e8bd69]">
                              {entry.name} · Individual Trackable Entries ({stats.done}/
                              {stats.total})
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {children.map((child) => {
                                const childDone = doneIdSet.has(child.id);
                                return (
                                  <div
                                    key={child.id}
                                    className={`flex items-center gap-2 rounded-xl border p-2 ${
                                      childDone
                                        ? 'bg-[#132234] border-[#2e6350]/80'
                                        : 'bg-[#10172b] border-[#24304e]'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => handleToggleFromUI(child.id)}
                                      aria-label={`Mark ${child.name} ${
                                        childDone ? 'incomplete' : 'complete'
                                      }`}
                                      className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg hover:bg-[#1b2440] cursor-pointer shrink-0"
                                    >
                                      {childDone ? (
                                        <CheckCircle2
                                          className="w-5 h-5 text-[#75d6a1]"
                                          aria-hidden="true"
                                        />
                                      ) : (
                                        <Circle
                                          className="w-5 h-5 text-[#7f8aa8]"
                                          aria-hidden="true"
                                        />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenById(child.id)}
                                      className="flex-1 min-w-0 text-left cursor-pointer"
                                    >
                                      <div className="text-xs sm:text-sm font-semibold text-[#f4f5fb] hover:text-[#f5dfa4] truncate">
                                        {child.name}
                                      </div>
                                      <div className="text-[10px] sm:text-[11px] text-[#8f99b4] truncate">
                                        {child.releaseDate} · {child.type}
                                        {child.verificationStatus === 'research-pending'
                                          ? ' · Research Pending'
                                          : ''}
                                      </div>
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Access Guide · Legal Sources */}
        <section className="rounded-2xl bg-[#10172b] border border-[#253152] p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-[#aab3ca]">
            Access guide · legal sources
          </h2>
          <p className="text-xs sm:text-[13px] text-[#9aa5c0] leading-relaxed max-w-3xl">
            Availability varies by country. Free-to-play games, official YouTube channels and
            previews are marked clearly. A platform link does not guarantee that a particular title
            is free in your region.
          </p>
          <div className="flex flex-wrap gap-2">
            {LEGAL_SOURCES.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#0c1222] border border-[#2b3859] text-xs font-medium text-[#7ed6dc] hover:border-[#7ed6dc]/50 transition-colors"
              >
                <span>{src.label}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1c2540] bg-[#070b15] px-4 py-6 text-center text-[11px] text-[#8792aa] leading-relaxed">
        <div className="max-w-4xl mx-auto space-y-1">
          <p>
            FATE ARCHIVE is an independent fan-made guide, not affiliated with TYPE-MOON, Aniplex or
            any streaming service. All trademarks belong to their respective owners.
          </p>
          <p>
            Progress is stored locally in this browser under key{' '}
            <span className="font-mono-num text-[#aab3ca]">fateArchiveV1</span> using permanent
            entry IDs (with automatic v1 migration backup).
          </p>
        </div>
      </footer>

      {/* Detail View Modal / Mobile Sheet */}
      {selectedEntry && (
        <EntryDetailModal
          entry={selectedEntry}
          doneIdSet={doneIdSet}
          sequenceNumber={getSequenceNumber(selectedEntry.id)}
          totalSequential={sequentialTotalCount}
          prevEntry={prevEntry}
          nextEntry={nextEntry}
          isEntryUnlocked={isEntryUnlocked}
          onClose={() => setSelectedId(null)}
          onToggleComplete={handleToggleFromUI}
          onCompleteAndAdvance={handleCompleteAndAdvance}
          onSelectEntryById={handleOpenById}
          onLockedSelect={handleLockedTap}
        />
      )}

      {/* Non-blocking Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] max-w-[90vw] px-4 py-2.5 rounded-xl bg-[#1a233d] border border-[#e8bd69]/60 text-xs sm:text-sm font-medium text-[#f4f5fb] shadow-xl text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
