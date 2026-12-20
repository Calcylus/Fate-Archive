import React from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  Lock,
  Sparkles,
} from 'lucide-react';
import type { FateEntry } from '../data/fateEntries';
import { CoverArtwork } from './CoverArtwork';
import { MediaBadges } from './MediaBadges';

interface EntryCardProps {
  entry: FateEntry;
  status: 'done' | 'current' | 'locked';
  sequenceNumber?: number | null;
  collectionStats?: { done: number; total: number };
  isExpanded?: boolean;
  onSelect: (entry: FateEntry) => void;
  onLockedTap?: (entry: FateEntry) => void;
  onToggleExpand?: (parentId: string) => void;
}

const PRIORITY_CLASS: Record<FateEntry['priority'], string> = {
  essential: 'text-[#f3d999] bg-[#e8bd69]/12 border-[#e8bd69]/35',
  optional: 'text-[#9fe6ed] bg-[#7ed6dc]/10 border-[#7ed6dc]/30',
  bonus: 'text-[#b6c0d8] bg-[#232d48]/70 border-[#364469]/60',
};

export const EntryCard: React.FC<EntryCardProps> = ({
  entry,
  status,
  sequenceNumber = null,
  collectionStats,
  isExpanded = false,
  onSelect,
  onLockedTap,
  onToggleExpand,
}) => {
  const isDone = status === 'done';
  const isCurrent = status === 'current';
  const isLocked = status === 'locked';
  const isPending = entry.verificationStatus === 'research-pending';
  const hasChildren = Boolean(collectionStats && collectionStats.total > 0);

  const handleCardClick = () => {
    if (isLocked) {
      onLockedTap?.(entry);
      return;
    }
    onSelect(entry);
  };

  return (
    <div
      className={`group relative rounded-2xl border transition-all duration-150 flex flex-col ${
        isCurrent
          ? 'bg-gradient-to-br from-[#1f2947] to-[#131a2f] border-[#e8bd69]/80 shadow-[0_0_24px_rgba(232,189,105,0.16)]'
          : isDone
            ? 'bg-gradient-to-br from-[#152038] to-[#101729] border-[#325b4b]/80 hover:border-[#75d6a1]/60'
            : isLocked
              ? 'bg-[#0d1222]/85 border-[#1e2740] opacity-70 hover:border-[#2e3a5c]'
              : isPending
                ? 'bg-[#121626]/90 border-[#6e562e]/60 hover:border-[#e8bd69]/60'
                : 'bg-[#11172b]/95 border-[#253152] hover:border-[#4b5d8c]'
      }`}
    >
      <button
        type="button"
        onClick={handleCardClick}
        aria-disabled={isLocked ? true : undefined}
        className={`w-full text-left p-3 flex items-stretch gap-3 min-h-[118px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8bd69] rounded-2xl ${
          isLocked ? 'cursor-not-allowed' : 'cursor-pointer'
        }`}
      >
        {/* Cover Thumbnail */}
        <div className="relative w-[70px] sm:w-[76px] shrink-0 rounded-xl overflow-hidden border border-[#2b3654]/80 self-stretch min-h-[96px]">
          <CoverArtwork
            src={entry.coverImage}
            alt={`${entry.name} cover artwork`}
            aspect={entry.coverAspect}
            unavailableLabel="No artwork"
            className={`w-full h-full ${isLocked ? 'grayscale-[45%] brightness-[0.55]' : ''}`}
            priority={isCurrent}
          />
          <span
            className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold font-mono-num leading-none ${
              isCurrent
                ? 'bg-[#e8bd69] text-[#090d1a]'
                : isDone
                  ? 'bg-[#193b2e]/95 text-[#9be5bb] border border-[#356b55]'
                  : 'bg-[#090d1a]/90 text-[#c2cadc] border border-[#2b3654]'
            }`}
          >
            {sequenceNumber !== null
              ? `#${String(sequenceNumber).padStart(2, '0')}`
              : entry.releaseYear ?? '—'}
          </span>
          {isLocked && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#060914]/45">
              <span className="w-7 h-7 rounded-full bg-[#090d1a]/90 border border-[#334063] flex items-center justify-center text-[#9aa5c0]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5 py-0.5">
          <div className="space-y-1">
            {/* Status & Priority Row */}
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold tracking-wide">
              {isDone && (
                <span className="inline-flex items-center gap-1 text-[#75d6a1]">
                  <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                  Completed
                </span>
              )}
              {isCurrent && (
                <span className="inline-flex items-center gap-1 text-[#e8bd69]">
                  <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                  Unlocked · Up Next
                </span>
              )}
              {isLocked && (
                <span className="inline-flex items-center gap-1 text-[#8f99b4]">
                  <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  Locked
                </span>
              )}
              <span
                className={`inline-flex items-center rounded px-1.5 py-0.5 border uppercase tracking-wider leading-none ${PRIORITY_CLASS[entry.priority]}`}
              >
                {entry.priority}
              </span>
              {isPending && (
                <span
                  className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 border border-[#a17830]/60 bg-[#3a2a14]/70 text-[#f3ce82] uppercase leading-none"
                  title="Details pending primary-source verification"
                >
                  <AlertTriangle className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  Pending
                </span>
              )}
              {entry.releaseYear !== null && (
                <span className="text-[10px] font-mono-num text-[#7f8aa8]">
                  {entry.releaseYear}
                </span>
              )}
            </div>

            <h3
              className={`text-[14px] sm:text-[15px] font-semibold leading-snug line-clamp-2 ${
                isLocked
                  ? 'text-[#b7c0d6]'
                  : 'text-[#f4f5fb] group-hover:text-[#f5dfa4]'
              }`}
            >
              {entry.name}
            </h3>
          </div>

          <div className="space-y-1.5">
            <MediaBadges items={entry.mediaAvailability} compact />
            <p className="text-[11px] text-[#8f99b4] truncate">
              {entry.storyEra}
            </p>
          </div>
        </div>

        {/* Disclosure */}
        <div className="flex items-center self-center shrink-0 pl-0.5">
          {isLocked ? (
            <Lock className="w-4 h-4 text-[#6c7794]" aria-hidden="true" />
          ) : (
            <ChevronRight
              className={`w-5 h-5 transition-transform duration-150 group-hover:translate-x-0.5 ${
                isCurrent ? 'text-[#e8bd69]' : 'text-[#8f99b4]'
              }`}
              aria-hidden="true"
            />
          )}
        </div>
      </button>

      {/* Expandable Child Collection Strip (accessible only when parent is unlocked or completed) */}
      {hasChildren && !isLocked && onToggleExpand && collectionStats && (
        <button
          type="button"
          onClick={() => onToggleExpand(entry.id)}
          className="w-full flex items-center justify-between gap-2 px-3.5 py-2 border-t border-[#222d4a] text-[11px] font-semibold text-[#d7deef] hover:bg-[#19223d] rounded-b-2xl transition-colors cursor-pointer min-h-[40px]"
        >
          <span className="inline-flex items-center gap-1.5">
            <FolderOpen className="w-3.5 h-3.5 text-[#e8bd69]" aria-hidden="true" />
            <span>
              {isExpanded ? 'Hide' : 'Show'} {collectionStats.total} items
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono-num text-[#9aa5c0]">
            <span>
              {collectionStats.done}/{collectionStats.total}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                isExpanded ? 'rotate-180 text-[#e8bd69]' : ''
              }`}
              aria-hidden="true"
            />
          </span>
        </button>
      )}
    </div>
  );
};
