import React from 'react';
import type { MediaAvailabilityItem, MediaFormatLabel } from '../data/fateEntries';

const FORMAT_STYLES: Record<MediaFormatLabel, string> = {
  'TV Anime': 'border-[#e8bd69]/40 bg-[#e8bd69]/10 text-[#f3d999]',
  Movie: 'border-[#e8bd69]/45 bg-[#e8bd69]/12 text-[#f3d999]',
  OVA: 'border-[#d4a56a]/40 bg-[#d4a56a]/10 text-[#ecc896]',
  ONA: 'border-[#e6be7a]/35 bg-[#e6be7a]/10 text-[#f0d8a8]',
  Special: 'border-[#dfaa70]/40 bg-[#dfaa70]/10 text-[#f2cf9f]',
  Short: 'border-[#c4a882]/35 bg-[#c4a882]/10 text-[#e0cca8]',
  Recap: 'border-[#9fa9c2]/35 bg-[#9fa9c2]/10 text-[#cbd3e6]',
  'Promotional Animation': 'border-[#c59be8]/35 bg-[#c59be8]/10 text-[#dfc4f7]',
  'TV Commercial': 'border-[#b98cd8]/35 bg-[#b98cd8]/10 text-[#d8b8ee]',
  'Web Commercial': 'border-[#a79ae6]/35 bg-[#a79ae6]/10 text-[#cfc7f7]',
  'Anniversary Film': 'border-[#f0cf7b]/50 bg-[#f0cf7b]/14 text-[#fae6aa]',
  'Opening Animation': 'border-[#8bc5e8]/35 bg-[#8bc5e8]/10 text-[#b8ddf5]',
  'Music Video': 'border-[#e39ac4]/35 bg-[#e39ac4]/10 text-[#f2c4df]',
  'Visual Novel': 'border-[#b99ce8]/40 bg-[#b99ce8]/10 text-[#d8c7f7]',
  Game: 'border-[#75d6a1]/35 bg-[#75d6a1]/10 text-[#9be5bb]',
  Manga: 'border-[#7ed6dc]/35 bg-[#7ed6dc]/10 text-[#9fe6ed]',
  'Light Novel': 'border-[#9db5e8]/35 bg-[#9db5e8]/10 text-[#c4d5f7]',
  Novel: 'border-[#9db5e8]/35 bg-[#9db5e8]/10 text-[#c4d5f7]',
  'Drama CD': 'border-[#aab3ca]/35 bg-[#aab3ca]/10 text-[#cfd6e8]',
  'Audio Drama': 'border-[#aab3ca]/35 bg-[#aab3ca]/10 text-[#cfd6e8]',
  Other: 'border-[#8e98b0]/35 bg-[#8e98b0]/10 text-[#c2cadc]',
};

interface MediaBadgesProps {
  items: MediaAvailabilityItem[];
  compact?: boolean;
  maxCompact?: number;
}

export const MediaBadges: React.FC<MediaBadgesProps> = ({
  items,
  compact = false,
  maxCompact = 3,
}) => {
  if (compact) {
    const visible = items.slice(0, maxCompact);
    const remaining = Math.max(0, items.length - visible.length);
    return (
      <div className="flex flex-wrap items-center gap-1" aria-label="Available media formats">
        {visible.map((item, idx) => (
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
        {remaining > 0 && (
          <span className="text-[10px] font-medium text-[#8f99b4] px-1">+{remaining}</span>
        )}
      </div>
    );
  }

  return (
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
  );
};
