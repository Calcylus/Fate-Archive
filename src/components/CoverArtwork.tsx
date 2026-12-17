import React, { useState } from 'react';
import { FateArchiveEmblem } from './FateArchiveLogo';

interface CoverArtworkProps {
  src: string | null;
  alt: string;
  aspect?: 'portrait' | 'landscape';
  unavailableLabel?: string;
  className?: string;
  priority?: boolean;
}

export const CoverArtwork: React.FC<CoverArtworkProps> = ({
  src,
  alt,
  aspect = 'portrait',
  unavailableLabel = 'Official cover artwork unavailable',
  className = '',
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#131b31] via-[#0d1324] to-[#080c18] border border-[#2b3654]/80 text-center p-3 ${className}`}
      >
        <FateArchiveEmblem className="w-10 h-10 opacity-75 mb-2" />
        <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#aab3ca]/85 leading-tight max-w-[140px]">
          {unavailableLabel}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0a0f1e] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className={`w-full h-full ${
          aspect === 'landscape' ? 'object-contain bg-[#090d1a]' : 'object-cover object-top'
        }`}
      />
    </div>
  );
};
