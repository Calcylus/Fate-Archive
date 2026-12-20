import React from 'react';
import { Check, ChevronRight, Lock, Sparkles } from 'lucide-react';
import type { FateEntry } from '../data/fateEntries';
import { CoverArtwork } from './CoverArtwork';
import { MediaBadges } from './MediaBadges';

interface EntryCardProps {
  entry: FateEntry;
  status: 'done' | 'current' | 'locked';
  doneCount: number;
  onSelect: (entry: FateEntry) => void;
  onLockedTap: (entry: FateEntry, doneCount: number) => void;
}

export const EntryCard: React.FC<EntryCardProps> = ({
  entry,
  status,
  doneCount,
  onSelect,
  onLockedTap,
}) => {
  const isLocked = status === 'locked';
  const isCurrent = status === 'current';
  const isDone = status === 'done';

  const handleClick = () => {
    if (isLocked) {
      onLockedTap(entry, doneCount);
      return;
    }
    onSelect(entry);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-disabled={isLocked}
      className={`group relative w-full text-left rounded-2xl border p-3 transition-transform duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8bd69] flex items-stretch gap-3.5 min-h-[116px] ${
        isCurrent
          ? 'bg-gradient-to-br from-[#1f2947] to-[#131a2f] border-[#e8bd69]/75 shadow-[0_0_24px_rgba(232,189,105,0.12)] cursor-pointer'
          : isDone
            ? 'bg-gradient-to-br from-[#152038] to-[#101729] border-[#325b4b]/80 hover:border-[#75d6a1]/60 cursor-pointer'
            : 'bg-[#0e1425]/80 border-[#222c47] opacity-60 cursor-not-allowed'
      }`}
    >
      {/* Cover Thumbnail */}
      <div className="relative w-[74px] sm:w-20 shrink-0 rounded-xl overflow-hidden border border-[#2b3654]/80 self-stretch min-h-[96px]">
        <CoverArtwork
          src={entry.coverImage}
          alt={`${entry.name} cover artwork`}
          aspect={entry.coverAspect}
          unavailableLabel="No artwork"
          className="w-full h-full"
          priority={isCurrent}
        />
        <span
          className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold font-mono-num leading-none ${
            isCurrent
              ? 'bg-[#e8bd69] text-[#090d1a]'
              : isDone
                ? 'bg-[#193b2e]/95 text-[#9be5bb] border border-[#356b55]'
                : 'bg-[#090d1a]/90 text-[#9aa5c0] border border-[#2b3654]'
          }`}
        >
          {String(entry.index + 1).padStart(2, '0')}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5 py-0.5">
        <div>
          {/* Quiet Status Row */}
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide mb-1">
            {isCurrent && (
              <span className="inline-flex items-center gap-1 text-[#e8bd69]">
                <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                Unlocked · Tap to open
              </span>
            )}
            {isDone && (
              <span className="inline-flex items-center gap-1 text-[#75d6a1]">
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Completed
              </span>
            )}
            {isLocked && (
              <span className="inline-flex items-center gap-1 text-[#8f99b4]">
                <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                Locked · Complete #{doneCount + 1} first
              </span>
            )}
          </div>

          <h3
            className={`text-[15px] sm:text-base font-semibold leading-snug line-clamp-2 ${
              isLocked ? 'text-[#aab3ca]' : 'text-[#f4f5fb] group-hover:text-[#f5dfa4]'
            }`}
          >
            {entry.name}
          </h3>
        </div>

        <div className="space-y-1.5">
          <MediaBadges items={entry.mediaAvailability} compact />
          <p className="text-[11px] text-[#8f99b4] truncate">
            {entry.type} · {entry.era}
          </p>
        </div>
      </div>

      {/* Disclosure / Lock Indicator */}
      <div className="flex items-center self-center shrink-0 pl-1">
        {isLocked ? (
          <Lock className="w-4 h-4 text-[#6d7896]" aria-hidden="true" />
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
  );
};
