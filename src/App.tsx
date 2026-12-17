import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Download,
  ExternalLink,
  Lock,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { CelebrationBanner } from './components/CelebrationBanner';
import { EntryCard } from './components/EntryCard';
import { EntryDetailModal } from './components/EntryDetailModal';
import { FateArchiveLogo } from './components/FateArchiveLogo';
import { FATE_ENTRIES, LEGAL_SOURCES, type FateEntry } from './data/fateEntries';
import {
  formatActiveTime,
  formatCalendarDuration,
  useArchiveProgress,
} from './hooks/useArchiveProgress';

const SECTIONS = Array.from(new Set(FATE_ENTRIES.map((e) => e.section)));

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
  } = useArchiveProgress();

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const currentEntry = FATE_ENTRIES[currentUnlockedIndex];
  const selectedEntry = selectedIndex !== null ? FATE_ENTRIES[selectedIndex] ?? null : null;

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result: { section: string; items: FateEntry[] }[] = [];

    for (const section of SECTIONS) {
      if (activeSection !== 'ALL' && section !== activeSection) continue;
      const items = FATE_ENTRIES.filter((entry) => {
        if (entry.section !== section) return false;
        if (!q) return true;
        const inName = entry.name.toLowerCase().includes(q);
        const inDesc = entry.desc.toLowerCase().includes(q);
        const inChars = entry.characters.some((c) => c.name.toLowerCase().includes(q));
        return inName || inDesc || inChars;
      });
      if (items.length > 0) {
        result.push({ section, items });
      }
    }
    return result;
  }, [activeSection, searchQuery]);

  const handleOpenEntry = (entry: FateEntry) => {
    if (entry.index > doneCount) {
      showToast(`Locked — complete entry #${doneCount + 1} first.`);
      return;
    }
    setSelectedIndex(entry.index);
  };

  const handleLockedTap = (_entry: FateEntry, currentDone: number) => {
    showToast(`Locked — complete entry #${currentDone + 1} (${FATE_ENTRIES[currentDone]?.name}) first.`);
  };

  const handleCompleteFromModal = (index: number) => {
    completeEntry(index);
    const nextDoneCount = Math.min(index + 1, totalCount);
    if (nextDoneCount >= totalCount) {
      setSelectedIndex(null);
      showToast('All 53 entries completed! The Archive is complete.');
    } else {
      setSelectedIndex(nextDoneCount);
      showToast(`Entry #${index + 1} completed! Unlocked #${nextDoneCount + 1}.`);
    }
  };

  const handleNavigateInModal = (index: number) => {
    if (index < 0 || index >= totalCount) return;
    if (index > doneCount) {
      showToast(`Locked — complete entry #${doneCount + 1} first.`);
      return;
    }
    setSelectedIndex(index);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_78%_-10%,#252c4f_0%,transparent_44%),linear-gradient(165deg,#080c18_0%,#0f162a_58%,#070b15_100%)] text-[#f4f5fb] flex flex-col">
      {/* Compact Sticky Mobile & Desktop Top Bar (<= 56px, under 15% mobile height) */}
      <header className="sticky top-0 z-30 h-14 bg-[#080c18]/90 backdrop-blur-md border-b border-[#1f2944]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8bd69] rounded-lg"
          >
            <FateArchiveLogo compact />
          </a>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={shareProgress}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#141c33] border border-[#293657] text-xs font-semibold text-[#d7deef] hover:bg-[#1c2645] whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#e8bd69]" aria-hidden="true" />
              <span>Share</span>
            </button>
            <button
              type="button"
              onClick={exportProgress}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#141c33] border border-[#293657] text-xs font-semibold text-[#d7deef] hover:bg-[#1c2645] whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#7ed6dc]" aria-hidden="true" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Hero & Current Frontier Action */}
        <section className="rounded-2xl bg-gradient-to-br from-[#151e36] via-[#11182c] to-[#0c1121] border border-[#283454] p-5 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3.5 max-w-2xl">
              <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#e8bd69]">
                A TYPE-MOON / FATE COMPLETION PROJECT
              </div>
              <FateArchiveLogo showTagline />
              <p className="text-sm sm:text-base text-[#b3bdd4] leading-relaxed">
                One guided journey through the Fate multiverse. Read the novels, play the games,
                watch the adaptations, explore the side stories — and earn your completion.
              </p>
            </div>

            {!isJourneyComplete && currentEntry && (
              <div className="lg:w-[380px] shrink-0 rounded-2xl bg-[#0b1020] border border-[#e8bd69]/55 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#e8bd69] uppercase tracking-wider">
                    Current Unlocked Entry
                  </span>
                  <span className="font-mono-num text-[#aab3ca]">
                    #{currentEntry.index + 1} / {totalCount}
                  </span>
                </div>
                <div className="text-base font-bold text-[#f4f5fb] leading-snug line-clamp-2">
                  {currentEntry.name}
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenEntry(currentEntry)}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl bg-[#e8bd69] text-[#090d1a] text-sm font-bold hover:bg-[#f1cb7d] active:scale-[0.99] transition-all cursor-pointer"
                >
                  <span>
                    {doneCount === 0
                      ? 'Begin the journey'
                      : `Continue entry #${currentEntry.index + 1}`}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* 4-Stat Chronicle Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <div className="rounded-xl bg-[#0c1222] border border-[#24304e] p-3.5">
              <div className="font-mono-num text-2xl font-bold text-[#e8bd69]">{doneCount}</div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9aa5c0] mt-0.5">
                Entries Completed
              </div>
            </div>

            <div className="rounded-xl bg-[#0c1222] border border-[#24304e] p-3.5">
              <div className="font-mono-num text-2xl font-bold text-[#e8bd69]">{percent}%</div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9aa5c0] mt-0.5">
                Overall Progress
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

          {/* Progress Bar */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#d7deef] tracking-wide uppercase">Your Journey Progress</span>
              <span className="font-mono-num text-[#e8bd69]">
                {doneCount} / {totalCount} complete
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
            <p className="text-xs text-[#9aa5c0]">
              {isJourneyComplete
                ? 'Archive complete — active timer stopped. Progress is saved on this device.'
                : 'Active time tracks automatically while this tab is open and pauses when hidden. Progress is saved on this device.'}
            </p>
          </div>
        </section>

        {/* Completion Celebration Screen when all 53 entries are finished */}
        {isJourneyComplete && (
          <CelebrationBanner
            totalCount={totalCount}
            activeMs={state.activeMs}
            elapsedCalendarMs={elapsedCalendarMs}
            started={state.started}
            onShare={shareProgress}
          />
        )}

        {/* Filter & Search Bar */}
        <section aria-label="Filter catalogue" className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#8f99b4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, description or character..."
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

            <div className="flex items-center gap-2 text-xs text-[#9aa5c0]">
              <Lock className="w-3.5 h-3.5 text-[#e8bd69] shrink-0" aria-hidden="true" />
              <span>Sequential route: complete each entry to unlock the next.</span>
            </div>
          </div>

          {/* Horizontal Scrollable Section Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            <button
              type="button"
              onClick={() => setActiveSection('ALL')}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                activeSection === 'ALL'
                  ? 'bg-[#e8bd69] text-[#090d1a] border-[#e8bd69]'
                  : 'bg-[#11182c] text-[#b8c1d8] border-[#263252] hover:border-[#495a87]'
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
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#e8bd69] text-[#090d1a] border-[#e8bd69]'
                      : 'bg-[#11182c] text-[#b8c1d8] border-[#263252] hover:border-[#495a87]'
                  }`}
                >
                  {shortSectionLabel(sec)} ({secCount})
                </button>
              );
            })}
          </div>
        </section>

        {/* 53-Entry Multiverse Catalogue Cards */}
        {filteredSections.length === 0 ? (
          <div className="rounded-2xl bg-[#11182c] border border-[#263252] p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-[#f4f5fb]">
              No entries match “{searchQuery}”.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveSection('ALL');
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[#1d2745] text-xs font-semibold text-[#e8bd69] cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredSections.map(({ section, items }) => (
              <section key={section} className="space-y-3">
                <div className="flex items-baseline justify-between gap-2 border-b border-[#1f2944] pb-2">
                  <h2 className="font-display text-sm sm:text-base font-bold tracking-[0.12em] uppercase text-[#e8bd69]">
                    {section}
                  </h2>
                  <span className="font-mono-num text-xs text-[#8f99b4] shrink-0">
                    {items.filter((e) => state.done.includes(e.index)).length} / {items.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {items.map((entry) => {
                    const isDone = state.done.includes(entry.index);
                    const status = isDone
                      ? 'done'
                      : entry.index === doneCount
                        ? 'current'
                        : 'locked';
                    return (
                      <EntryCard
                        key={entry.index}
                        entry={entry}
                        status={status}
                        doneCount={doneCount}
                        onSelect={handleOpenEntry}
                        onLockedTap={handleLockedTap}
                      />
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
            Availability varies by country. Free-to-play games and official previews are marked
            clearly. A platform link does not guarantee that a particular title is free in your
            region.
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
            Progress is stored locally in this browser. Share your progress with friends; each
            person has their own save.
          </p>
        </div>
      </footer>

      {/* Detail View Modal / Mobile Sheet */}
      {selectedEntry && (
        <EntryDetailModal
          entry={selectedEntry}
          totalCount={totalCount}
          doneCount={doneCount}
          isCompleted={state.done.includes(selectedEntry.index)}
          isCurrentUnlocked={selectedEntry.index === doneCount}
          onClose={() => setSelectedIndex(null)}
          onComplete={handleCompleteFromModal}
          onNavigate={handleNavigateInModal}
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
