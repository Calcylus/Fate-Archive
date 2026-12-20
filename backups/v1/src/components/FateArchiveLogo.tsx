import React from 'react';

interface LogoProps {
  compact?: boolean;
  showTagline?: boolean;
}

export const FateArchiveEmblem: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="fa-medallion-bg" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#1b2440" />
        <stop offset="65%" stopColor="#0d1324" />
        <stop offset="100%" stopColor="#070a14" />
      </radialGradient>
      <linearGradient id="fa-gold" x1="16" y1="12" x2="104" y2="108" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f5dfa4" />
        <stop offset="50%" stopColor="#e8bd69" />
        <stop offset="100%" stopColor="#b88835" />
      </linearGradient>
    </defs>

    {/* Obsidian Medallion Base */}
    <circle cx="60" cy="60" r="57" fill="url(#fa-medallion-bg)" stroke="url(#fa-gold)" strokeWidth="2.2" />
    <circle cx="60" cy="60" r="50" stroke="#e8bd69" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 4" />
    <circle cx="60" cy="60" r="44" stroke="#e8bd69" strokeOpacity="0.55" strokeWidth="1.2" />

    {/* Cardinal Astrolabe Points */}
    <path d="M60 8V16M60 104V112M8 60H16M104 60H112" stroke="url(#fa-gold)" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M60 16L62.8 22H57.2L60 16Z" fill="url(#fa-gold)" />
    <path d="M60 104L62.8 98H57.2L60 104Z" fill="url(#fa-gold)" />

    {/* Original Holy Grail Chalice Silhouette */}
    <path
      d="M41 34H79C79 49 72 59 60 63C48 59 41 49 41 34Z"
      fill="#e8bd69"
      fillOpacity="0.14"
      stroke="url(#fa-gold)"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Chalice Rim & Inner Flame */}
    <path d="M38 34H82" stroke="url(#fa-gold)" strokeWidth="2.4" strokeLinecap="round" />
    <path
      d="M60 39C62.5 44 65 46.5 65 50.5C65 53.5 62.8 55.8 60 55.8C57.2 55.8 55 53.5 55 50.5C55 46.5 57.5 44 60 39Z"
      fill="url(#fa-gold)"
    />
    {/* Chalice Stem & Base */}
    <path d="M60 63V81" stroke="url(#fa-gold)" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M53 71H67" stroke="url(#fa-gold)" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M44 88C46.5 83.5 52 81 60 81C68 81 73.5 83.5 76 88H44Z"
      fill="url(#fa-gold)"
      fillOpacity="0.24"
      stroke="url(#fa-gold)"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

export const FateArchiveLogo: React.FC<LogoProps> = ({ compact = false, showTagline = false }) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2.5 shrink-0">
        <FateArchiveEmblem className="w-8 h-8 shrink-0" />
        <span className="font-display text-sm sm:text-base font-bold tracking-[0.16em] text-[#f4f5fb] whitespace-nowrap">
          FATE <span className="text-[#e8bd69]">ARCHIVE</span>
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <FateArchiveEmblem className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 drop-shadow-[0_0_24px_rgba(232,189,105,0.22)]" />
      <div className="min-w-0">
        <div className="font-display text-2xl sm:text-4xl font-bold tracking-[0.14em] text-[#f4f5fb] leading-none">
          FATE <span className="text-[#e8bd69]">ARCHIVE</span>
        </div>
        {showTagline && (
          <p className="mt-1.5 text-xs sm:text-sm tracking-[0.18em] uppercase text-[#aab3ca] font-medium">
            The Multiverse Completion Chronicle
          </p>
        )}
      </div>
    </div>
  );
};
