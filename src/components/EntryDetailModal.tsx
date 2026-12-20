import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  FolderOpen,
  Info,
  Layers,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  CHILDREN_BY_PARENT_ID,
  ENTRY_BY_ID,
  type CharacterInfo,
  type FateEntry,
} from '../data/fateEntries';
import { CoverArtwork } from './CoverArtwork';
import { MediaBadges } from './MediaBadges';

interface EntryDetailModalProps {
  entry: FateEntry;
  doneIdSet: Set<string>;
  sequenceNumber: number | null;
  totalSequential: number;
  prevEntry: FateEntry | null;
  nextEntry: FateEntry | null;
  isEntryUnlocked: (id: string) => boolean;
  onClose: () => void;
  onToggleComplete: (id: string) => void;
  onCompleteAndAdvance: (id: string) => void;
  onSelectEntryById: (id: string) => void;
  onLockedSelect: (entry: FateEntry) => void;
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
  doneIdSet,
  sequenceNumber,
  totalSequential,
  prevEntry,
  nextEntry,
  isEntryUnlocked,
  onClose,
  onToggleComplete,
  onCompleteAndAdvance,
  onSelectEntryById,
  onLockedSelect,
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

  const isCompleted = doneIdSet.has(entry.id);
  const isPending = entry.verificationStatus === 'research-pending';
  const childEntries = CHILDREN_BY_PARENT_ID.get(entry.id) ?? [];
  const parentEntry = entry.parentId ? ENTRY_BY_ID.get(entry.parentId) ?? null : null;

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
            <span className="font-mono-num text-[11px] font-semibold tracking-wider text-[#aab3ca] uppercase block truncate">
              {sequenceNumber !== null
                ? `Entry #${String(sequenceNumber).padStart(2, '0')} / ${totalSequential}`
                : `Collection Item`}
              {entry.legacyIndex !== undefined
                ? ` · Orig #${String(entry.legacyIndex + 1).padStart(2, '0')}`
                : ''}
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
          {/* Parent Collection Back-link */}
          {parentEntry && (
            <button
              type="button"
              onClick={() => onSelectEntryById(parentEntry.id)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7ed6dc] hover:text-[#a8edf2] bg-[#142038] border border-[#2a3b61] rounded-lg px-3 py-1.5 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Part of collection: {parentEntry.name}</span>
            </button>
          )}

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
                <span>{entry.franchise}</span>
                <span aria-hidden="true" className="text-[#4a5672]">·</span>
                <span className="text-[#cfd6e8]">{entry.continuity}</span>
                {isPending ? (
                  <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] bg-[#3a2a14] border border-[#a17830]/60 text-[#f3ce82] uppercase">
                    <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                    Research Pending
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] bg-[#163128] border border-[#2e6350] text-[#9be5bb] uppercase">
                    <Check className="w-3 h-3" aria-hidden="true" />
                    Confirmed
                  </span>
                )}
              </div>

              <div>
                <h2
                  id="detail-modal-title"
                  className="font-display text-xl sm:text-2xl font-bold text-[#f4f5fb] leading-snug"
                >
                  {entry.name}
                </h2>
                {entry.japaneseTitle && (
                  <p className="text-xs sm:text-sm text-[#9aa5c0] mt-1">{entry.japaneseTitle}</p>
                )}
                {entry.alternateTitles && entry.alternateTitles.length > 0 && (
                  <p className="text-[11px] text-[#7f8aa8] mt-0.5">
                    Also known as: {entry.alternateTitles.join(' · ')}
                  </p>
                )}
              </div>

              {/* Metadata Grid */}
              <div className="space-y-1.5 text-xs sm:text-[13px] text-[#c3cbe0]">
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-[#7ed6dc] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong className="text-[#eef1fa]">Release Date:</strong> {entry.releaseDate}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[#e8bd69] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong className="text-[#eef1fa]">Story Era:</strong> {entry.storyEra}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Layers className="w-4 h-4 text-[#9db5e8] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {entry.type} · <span className="text-[#9aa5c0]">{entry.canonStatus}</span> ·{' '}
                    <span className="uppercase text-[11px] text-[#e8bd69]">{entry.priority}</span>
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8f99b4] mb-1.5">
                  Media Availability
                </div>
                <MediaBadges items={entry.mediaAvailability} />
              </div>

              <p className="text-[11px] text-[#8f99b4]">
                Timeline group: {entry.timelineGroup} · Artwork: {entry.coverSourceLabel}
              </p>
            </div>
          </div>

          {/* Spoiler Warning */}
          {entry.spoilers && (
            <div className="flex items-start gap-2.5 rounded-xl bg-[#2f1d1f] border border-[#7c4146] p-3 text-xs sm:text-[13px] text-[#f4c6ca] leading-relaxed">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#f08b94]" aria-hidden="true" />
              <span>
                <strong className="text-[#ffd9dc]">Spoiler Note:</strong> {entry.spoilers}
              </span>
            </div>
          )}

          {/* Audit Correction Note (when original 53 entry was audited) */}
          {entry.auditNote && (
            <div className="flex items-start gap-2.5 rounded-xl bg-[#16223c] border border-[#344e82] p-3 text-xs text-[#c7d6f5] leading-relaxed">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#7ed6dc]" aria-hidden="true" />
              <span>
                <strong className="text-[#eaf0ff]">Chronology Audit Note:</strong> {entry.auditNote}
              </span>
            </div>
          )}

          {/* Overview */}
          <section className="space-y-2 border-t border-[#222d4a] pt-5">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#aab3ca]">
              Archive Overview
            </h3>
            <p className="text-[15px] leading-relaxed text-[#e1e6f4]">{entry.desc}</p>
          </section>

          {/* Prerequisites (respects strict sequential lock) */}
          {entry.prerequisites.length > 0 && (
            <section className="space-y-2.5 border-t border-[#222d4a] pt-5">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#aab3ca]">
                Related Prerequisites
              </h3>
              <div className="flex flex-wrap gap-2">
                {entry.prerequisites.map((preId) => {
                  const pre = ENTRY_BY_ID.get(preId);
                  if (!pre) return null;
                  const preDone = doneIdSet.has(pre.id);
                  const preUnlocked = isEntryUnlocked(pre.id);
                  return (
                    <button
                      key={pre.id}
                      type="button"
                      aria-disabled={!preUnlocked ? true : undefined}
                      onClick={() =>
                        preUnlocked ? onSelectEntryById(pre.id) : onLockedSelect(pre)
                      }
                      className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                        preDone
                          ? 'bg-[#163128] border-[#2e6350] text-[#9be5bb] cursor-pointer'
                          : preUnlocked
                            ? 'bg-[#141c33] border-[#e8bd69]/50 text-[#f3d999] hover:border-[#e8bd69] cursor-pointer'
                            : 'bg-[#0e1324] border-[#222b45] text-[#7f8aa8] cursor-not-allowed opacity-75'
                      }`}
                    >
                      {preDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : preUnlocked ? (
                        <Circle className="w-3.5 h-3.5 shrink-0 text-[#e8bd69]" aria-hidden="true" />
                      ) : (
                        <Lock className="w-3 h-3 shrink-0 text-[#7f8aa8]" aria-hidden="true" />
                      )}
                      <span>{pre.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Trackable Collection Children */}
          {childEntries.length > 0 && (
            <section className="space-y-3 border-t border-[#222d4a] pt-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-[#e8bd69]" aria-hidden="true" />
                  <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#aab3ca]">
                    Included Entries ({childEntries.filter((c) => doneIdSet.has(c.id)).length} /{' '}
                    {childEntries.length})
                  </h3>
                </div>
              </div>
              <div className="space-y-2">
                {childEntries.map((child) => {
                  const childDone = doneIdSet.has(child.id);
                  const childPending = child.verificationStatus === 'research-pending';
                  return (
                    <div
                      key={child.id}
                      className={`flex items-center gap-2 rounded-xl border p-2.5 ${
                        childDone
                          ? 'bg-[#132234] border-[#2e6350]/80'
                          : 'bg-[#0c1222] border-[#24304e]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleComplete(child.id)}
                        aria-label={`Mark ${child.name} ${childDone ? 'incomplete' : 'complete'}`}
                        className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg hover:bg-[#1b2440] cursor-pointer shrink-0"
                      >
                        {childDone ? (
                          <CheckCircle2 className="w-5 h-5 text-[#75d6a1]" aria-hidden="true" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#7f8aa8]" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectEntryById(child.id)}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="text-sm font-semibold text-[#f4f5fb] hover:text-[#f5dfa4] truncate">
                          {child.name}
                        </div>
                        <div className="text-[11px] text-[#8f99b4] truncate">
                          {child.releaseDate} · {child.type}
                          {childPending ? ' · Research Pending' : ''}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectEntryById(child.id)}
                        className="min-h-[36px] px-2.5 rounded-lg text-[11px] font-semibold text-[#e8bd69] hover:bg-[#1b2440] cursor-pointer shrink-0"
                      >
                        Open
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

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
                <CharacterPortrait key={`${entry.id}-${ch.name}`} character={ch} />
              ))}
            </div>
          </section>

          {/* Source & Reference Links */}
          {entry.sourceLinks.length > 0 && (
            <section className="space-y-2.5 border-t border-[#222d4a] pt-5">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#9db5e8]" aria-hidden="true" />
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#aab3ca]">
                  Sources &amp; Verification References
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {entry.sourceLinks.map((src) => (
                  <a
                    key={src.url + src.label}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#0e1528] border border-[#2b3859] text-xs font-medium text-[#b9cdf7] hover:border-[#9db5e8]/60 transition-colors"
                  >
                    <span>{src.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>
          )}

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
                Free access note: use official free-to-play releases, publisher previews, official
                YouTube channels, library services or legitimate promotions where available. No
                pirated uploads or unauthorized downloads.
              </span>
            </div>
          </section>
        </div>

        {/* Sticky Bottom Thumb-Zone Action Bar */}
        <div className="px-4 sm:px-6 py-3 bg-[#0c1120]/95 border-t border-[#24304e] flex items-center gap-2.5 shrink-0">
          {(() => {
            const prevUnlocked = Boolean(prevEntry && isEntryUnlocked(prevEntry.id));
            return (
              <button
                type="button"
                disabled={!prevEntry}
                aria-disabled={prevEntry && !prevUnlocked ? true : undefined}
                onClick={() => {
                  if (!prevEntry) return;
                  if (prevUnlocked) onSelectEntryById(prevEntry.id);
                  else onLockedSelect(prevEntry);
                }}
                className={`inline-flex items-center justify-center gap-1 min-h-[48px] px-3.5 rounded-xl bg-[#18213b] border border-[#2d3a5c] text-xs sm:text-sm font-semibold disabled:opacity-35 disabled:cursor-not-allowed shrink-0 ${
                  prevEntry && !prevUnlocked
                    ? 'text-[#7f8aa8] opacity-65 cursor-not-allowed'
                    : 'text-[#d7deef] hover:bg-[#202c4d] cursor-pointer'
                }`}
              >
                {prevEntry && !prevUnlocked ? (
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">Prev</span>
              </button>
            );
          })()}

          <button
            type="button"
            onClick={() =>
              isCompleted ? onToggleComplete(entry.id) : onCompleteAndAdvance(entry.id)
            }
            className={`flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl text-xs sm:text-sm font-bold active:scale-[0.99] transition-all cursor-pointer ${
              isCompleted
                ? 'bg-[#163128] border border-[#2e6350] text-[#9be5bb] hover:bg-[#1c3d32]'
                : 'bg-[#e8bd69] text-[#090d1a] hover:bg-[#f1cb7d] shadow-lg shadow-[#e8bd69]/15'
            }`}
          >
            {isCompleted ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Completed · Tap to Undo</span>
              </>
            ) : sequenceNumber !== null && sequenceNumber < totalSequential ? (
              <>
                <span className="truncate">Mark #{sequenceNumber} Complete &amp; Unlock Next</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </>
            ) : (
              <>
                <span>Mark Complete</span>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              </>
            )}
          </button>

          {(() => {
            const nextUnlocked = Boolean(nextEntry && isEntryUnlocked(nextEntry.id));
            return (
              <button
                type="button"
                disabled={!nextEntry}
                aria-disabled={nextEntry && !nextUnlocked ? true : undefined}
                onClick={() => {
                  if (!nextEntry) return;
                  if (nextUnlocked) onSelectEntryById(nextEntry.id);
                  else onLockedSelect(nextEntry);
                }}
                className={`inline-flex items-center justify-center gap-1 min-h-[48px] px-3.5 rounded-xl bg-[#18213b] border border-[#2d3a5c] text-xs sm:text-sm font-semibold disabled:opacity-35 disabled:cursor-not-allowed shrink-0 ${
                  nextEntry && !nextUnlocked
                    ? 'text-[#7f8aa8] opacity-65 cursor-not-allowed'
                    : 'text-[#d7deef] hover:bg-[#202c4d] cursor-pointer'
                }`}
              >
                <span className="hidden sm:inline">Next</span>
                {nextEntry && !nextUnlocked ? (
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
