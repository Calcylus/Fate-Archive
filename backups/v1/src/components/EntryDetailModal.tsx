import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  Layers,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { CharacterInfo, FateEntry } from '../data/fateEntries';
import { CoverArtwork } from './CoverArtwork';
import { MediaBadges } from './MediaBadges';

interface EntryDetailModalProps {
  entry: FateEntry;
  totalCount: number;
  doneCount: number;
  isCompleted: boolean;
  isCurrentUnlocked: boolean;
  onClose: () => void;
  onComplete: (index: number) => void;
  onNavigate: (index: number) => void;
}

const CharacterPortrait: React.FC<{ character: CharacterInfo }> = ({ character }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [character.portrait]);

  const initial = character.name.charAt(0).toUpperCase();

  return (
    <div className="flex items-center gap-3 rounded-xl bg-[#0c1222] border border-[#24304e] p-2.5">
      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#324063] bg-[#131b31] flex items-center justify-center">
        {character.portrait && !imgError ? (
          <img
            src={character.portrait}
            alt={character.name}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <span
            className="font-display text-sm font-bold text-[#e8bd69]"
            title="Character portrait unavailable"
          >
            {initial}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-[#f4f5fb] truncate">{character.name}</div>
        <div className="text-xs text-[#9aa5c0] leading-snug line-clamp-2">{character.role}</div>
        {(!character.portrait || imgError) && (
          <div className="text-[10px] text-[#75809e] mt-0.5">Portrait unavailable</div>
        )}
      </div>
    </div>
  );
};

export const EntryDetailModal: React.FC<EntryDetailModalProps> = ({
  entry,
  totalCount,
  doneCount,
  isCompleted,
  isCurrentUnlocked,
  onClose,
  onComplete,
  onNavigate,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const canGoNext = entry.index + 1 <= doneCount && entry.index + 1 < totalCount;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 backdrop-blur-sm md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-sheet-up relative w-full md:max-w-3xl h-[94dvh] md:h-auto md:max-h-[90dvh] flex flex-col rounded-t-3xl md:rounded-2xl bg-[#101629] border border-[#2d3a5c] shadow-2xl overflow-hidden">
        {/* Sticky Top Bar */}
        <div className="flex items-center justify-between gap-2 px-3 sm:px-5 py-2.5 bg-[#0c1120]/95 border-b border-[#24304e] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-[#e8bd69] hover:bg-[#1b2440] active:bg-[#232f52] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="text-center min-w-0">
            <span className="font-mono-num text-xs font-semibold tracking-wider text-[#aab3ca] uppercase">
              Entry {entry.index + 1} of {totalCount}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close entry details"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-[#aab3ca] hover:text-[#f4f5fb] hover:bg-[#1b2440] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-6">
          {/* Header Block with Cover Artwork */}
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div
              className={`shrink-0 rounded-2xl overflow-hidden border border-[#2b3654] shadow-lg mx-auto sm:mx-0 ${
                entry.coverAspect === 'landscape'
                  ? 'w-full max-w-[300px] sm:w-64 aspect-video'
                  : 'w-44 sm:w-44 aspect-[3/4]'
              }`}
            >
              <CoverArtwork
                src={entry.coverImage}
                alt={`${entry.name} artwork`}
                aspect={entry.coverAspect}
                unavailableLabel={entry.coverSourceLabel}
                className="w-full h-full"
                priority
              />
            </div>

            <div className="flex-1 min-w-0 space-y-3 w-full">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#e8bd69] tracking-wide">
                <span>{entry.section}</span>
                {isCompleted && (
                  <>
                    <span aria-hidden="true" className="text-[#4a5672]">·</span>
                    <span className="text-[#75d6a1]">Completed</span>
                  </>
                )}
              </div>

              <h2
                id="detail-modal-title"
                className="font-display text-xl sm:text-2xl font-bold text-[#f4f5fb] leading-snug"
              >
                {entry.name}
              </h2>

              <div className="space-y-1.5 text-xs sm:text-[13px] text-[#aab3ca]">
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[#e8bd69] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{entry.era}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Layers className="w-4 h-4 text-[#7ed6dc] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{entry.type}</span>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8f99b4] mb-1.5">
                  Media Availability
                </div>
                <MediaBadges items={entry.mediaAvailability} />
              </div>

              <p className="text-[11px] text-[#8f99b4]">
                Artwork: {entry.coverSourceLabel}
              </p>
            </div>
          </div>

          {/* Overview */}
          <section className="space-y-2 border-t border-[#222d4a] pt-5">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#aab3ca]">
              Archive Overview
            </h3>
            <p className="text-[15px] leading-relaxed text-[#e1e6f4]">{entry.desc}</p>
          </section>

          {/* Character Database */}
          <section className="space-y-3 border-t border-[#222d4a] pt-5">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#e8bd69]" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#aab3ca]">
                Key Characters in This Work
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {entry.characters.map((ch) => (
                <CharacterPortrait key={`${entry.index}-${ch.name}`} character={ch} />
              ))}
            </div>
          </section>

          {/* Legal Access Links */}
          <section className="space-y-3 border-t border-[#222d4a] pt-5">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#aab3ca]">
              Where to Watch, Read or Play
            </h3>
            <div className="flex flex-wrap gap-2">
              {entry.links.map(([label, url]) => (
                <a
                  key={url + label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#151e36] border border-[#2f3d63] text-xs sm:text-[13px] font-medium text-[#7ed6dc] hover:bg-[#1b2747] hover:border-[#7ed6dc]/50 transition-colors"
                >
                  <span>{label}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
            <p className="text-xs sm:text-[13px] text-[#aab3ca] leading-relaxed">{entry.access}</p>

            <div className="flex items-start gap-2.5 rounded-xl bg-[#272017] border border-[#614e2e] p-3 text-xs text-[#f0d99f] leading-relaxed">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#e8bd69]" aria-hidden="true" />
              <span>
                Free access note: use official free-to-play releases, publisher previews, library
                services or legitimate free promotions where available. This guide does not link to
                pirated uploads or unauthorized downloads.
              </span>
            </div>
          </section>
        </div>

        {/* Sticky Bottom Thumb-Zone Action Bar */}
        <div className="px-4 sm:px-6 py-3 bg-[#0c1120]/95 border-t border-[#24304e] flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={entry.index === 0}
            onClick={() => onNavigate(entry.index - 1)}
            className="inline-flex items-center justify-center gap-1 min-h-[48px] px-3.5 rounded-xl bg-[#18213b] border border-[#2d3a5c] text-xs sm:text-sm font-semibold text-[#d7deef] hover:bg-[#202c4d] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Prev</span>
          </button>

          {isCurrentUnlocked && !isCompleted ? (
            <button
              type="button"
              onClick={() => onComplete(entry.index)}
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl bg-[#e8bd69] text-[#090d1a] text-sm font-bold hover:bg-[#f1cb7d] active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-[#e8bd69]/15"
            >
              <span>Mark entry {entry.index + 1} complete</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <div className="flex-1 flex items-center gap-2">
              <div className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3 rounded-xl bg-[#163128] border border-[#2e6350] text-xs sm:text-sm font-semibold text-[#9be5bb]">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Completed</span>
              </div>
              {canGoNext && (
                <button
                  type="button"
                  onClick={() => onNavigate(entry.index + 1)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 rounded-xl bg-[#e8bd69] text-[#090d1a] text-xs sm:text-sm font-bold hover:bg-[#f1cb7d] cursor-pointer shrink-0"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
