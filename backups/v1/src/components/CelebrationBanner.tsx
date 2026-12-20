import React from 'react';
import { Award, Share2 } from 'lucide-react';
import { formatActiveTime, formatCalendarDuration } from '../hooks/useArchiveProgress';

interface CelebrationBannerProps {
  totalCount: number;
  activeMs: number;
  elapsedCalendarMs: number;
  started: number | null;
  onShare: () => void;
}

export const CelebrationBanner: React.FC<CelebrationBannerProps> = ({
  totalCount,
  activeMs,
  elapsedCalendarMs,
  started,
  onShare,
}) => {
  return (
    <section className="rounded-2xl bg-gradient-to-br from-[#1d2542] via-[#131a2f] to-[#0f1526] border border-[#e8bd69]/60 p-6 sm:p-8 text-center shadow-[0_0_50px_rgba(232,189,105,0.12)]">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#e8bd69]/15 border border-[#e8bd69]/50 text-[#e8bd69] mb-4">
        <Award className="w-7 h-7" aria-hidden="true" />
      </div>

      <div className="text-xs font-bold tracking-[0.2em] uppercase text-[#e8bd69]">
        The Archive Is Complete
      </div>
      <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#f4f5fb] mt-2">
        Congratulations, Master.
      </h2>
      <p className="text-sm sm:text-base text-[#b8c1d8] max-w-2xl mx-auto mt-3 leading-relaxed">
        You have completed every entry in the Fate Archive journey. From Fuyuki to the Moon Cell,
        from the Lostbelts to the wider Type-Moon universe — you made it through the multiverse.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto my-6">
        <div className="rounded-xl bg-[#0c1222] border border-[#283454] p-3.5">
          <div className="font-mono-num text-2xl font-bold text-[#e8bd69]">{totalCount}</div>
          <div className="text-[11px] uppercase tracking-wider text-[#9aa5c0] mt-1">
            Entries Cleared
          </div>
        </div>
        <div className="rounded-xl bg-[#0c1222] border border-[#283454] p-3.5">
          <div className="font-mono-num text-2xl font-bold text-[#75d6a1]">100%</div>
          <div className="text-[11px] uppercase tracking-wider text-[#9aa5c0] mt-1">
            Completion
          </div>
        </div>
        <div className="rounded-xl bg-[#0c1222] border border-[#283454] p-3.5">
          <div className="font-mono-num text-xl sm:text-2xl font-bold text-[#e8bd69]">
            {formatActiveTime(activeMs)}
          </div>
          <div className="text-[11px] uppercase tracking-wider text-[#9aa5c0] mt-1">
            Active Time
          </div>
        </div>
        <div className="rounded-xl bg-[#0c1222] border border-[#283454] p-3.5">
          <div className="text-xs sm:text-sm font-semibold text-[#f4f5fb] leading-snug">
            {started ? formatCalendarDuration(elapsedCalendarMs) : '—'}
          </div>
          <div className="text-[11px] uppercase tracking-wider text-[#9aa5c0] mt-1">
            Calendar Time
          </div>
        </div>
      </div>

      <p className="text-base font-medium text-[#e8bd69] mb-5">Your journey is now legend.</p>

      <button
        type="button"
        onClick={onShare}
        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#e8bd69] text-[#090d1a] text-sm font-bold hover:bg-[#f1cb7d] transition-colors cursor-pointer"
      >
        <Share2 className="w-4 h-4" aria-hidden="true" />
        <span>Share your achievement</span>
      </button>
    </section>
  );
};
