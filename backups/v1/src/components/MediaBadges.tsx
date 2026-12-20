import React from 'react';
import type { MediaAvailabilityItem, MediaFormatLabel } from '../data/fateEntries';

const FORMAT_STYLES: Record<MediaFormatLabel, string> = {
  ANIME: 'border-[#e8bd69]/40 bg-[#e8bd69]/10 text-[#f3d999]',
  FILM: 'border-[#e8bd69]/45 bg-[#e8bd69]/12 text-[#f3d999]',
  OVA: 'border-[#d4a56a]/40 bg-[#d4a56a]/10 text-[#ecc896]',
  MANGA: 'border-[#7ed6dc]/35 bg-[#7ed6dc]/10 text-[#9fe6ed]',
  'LIGHT NOVEL': 'border-[#9db5e8]/35 bg-[#9db5e8]/10 text-[#c4d5f7]',
  'VISUAL NOVEL': 'border-[#b99ce8]/40 bg-[#b99ce8]/10 text-[#d8c7f7]',
  GAME: 'border-[#75d6a1]/35 bg-[#75d6a1]/10 text-[#9be5bb]',
  'DRAMA CD': 'border-[#aab3ca]/35 bg-[#aab3ca]/10 text-[#cfd6e8]',
};

interface MediaBadgesProps {
  items: MediaAvailabilityItem[];
  compact?: boolean;
}

export const MediaBadges: React.FC<MediaBadgesProps> = ({ items, compact = false }) => {
  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-1.5" aria-label="Available media formats">
        {items.map((item, idx) => (
          <span
            key={`${item.label}-${idx}`}
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wider border whitespace-nowrap ${FORMAT_STYLES[item.label]}`}
            title={`${item.label} (${item.relation})`}
          >
            {item.label}
            {item.relation === 'Original Source' && (
              <span className="text-[9px] opacity-85 font-bold" aria-label="Original source">
                ★
              </span>
            )}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {items.map((item, idx) => (
          <div
            key={`${item.label}-${idx}`}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold tracking-wide border ${FORMAT_STYLES[item.label]}`}
          >
            <span>{item.label}</span>
            <span className="text-[10px] opacity-75 font-medium">· {item.relation}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
