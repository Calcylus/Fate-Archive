import type { FateEntry } from '../types/archive';
import { FATE_ANIME_EXPANSION } from './fateAnimeExpansion';
import { ORIGINAL_53_ENTRIES } from './fateEntriesOriginal';
import { FGO_PROMO_ENTRIES } from './fgoPromoCollection';
import { LEGACY_INDEX_TO_ID } from './legacyMap';

export * from '../types/archive';
export { LEGACY_INDEX_TO_ID };

export const FATE_ENTRIES: FateEntry[] = [
  ...ORIGINAL_53_ENTRIES,
  ...FATE_ANIME_EXPANSION,
  ...FGO_PROMO_ENTRIES,
];

export const ENTRY_BY_ID: Map<string, FateEntry> = new Map(
  FATE_ENTRIES.map((entry) => [entry.id, entry])
);

export const CHILDREN_BY_PARENT_ID: Map<string, FateEntry[]> = (() => {
  const map = new Map<string, FateEntry[]>();
  for (const entry of FATE_ENTRIES) {
    if (!entry.parentId) continue;
    const list = map.get(entry.parentId) ?? [];
    list.push(entry);
    map.set(entry.parentId, list);
  }
  return map;
})();

export const TOP_LEVEL_ENTRIES: FateEntry[] = FATE_ENTRIES.filter((e) => !e.parentId);

/**
 * Canonical strict-sequential unlocking order: all top-level entries ordered
 * globally by in-universe Story Chronology (`storyOrder`), so e.g.
 * Garden of Avalon (#1) → Samurai Remnant → type Redline → Fate/Zero → El-Melloi II → Fate/stay night.
 */
export const SEQUENTIAL_ENTRIES: FateEntry[] = [...TOP_LEVEL_ENTRIES].sort(
  (a, b) =>
    a.storyOrder - b.storyOrder ||
    (a.releaseYear ?? 9999) - (b.releaseYear ?? 9999) ||
    a.id.localeCompare(b.id)
);

export const SEQUENTIAL_INDEX_BY_ID: Map<string, number> = new Map(
  SEQUENTIAL_ENTRIES.map((entry, index) => [entry.id, index])
);

export const TRACKABLE_CONFIRMED_IDS: Set<string> = new Set(
  FATE_ENTRIES.filter((e) => e.verificationStatus === 'confirmed').map((e) => e.id)
);

export const LEGAL_SOURCES = [
  { label: 'Crunchyroll · anime', url: 'https://www.crunchyroll.com/' },
  { label: 'Netflix · anime', url: 'https://www.netflix.com/' },
  { label: 'JustWatch · check availability', url: 'https://www.justwatch.com/' },
  { label: 'Aniplex · official videos', url: 'https://www.youtube.com/@AniplexUSA' },
  { label: 'FGO Official YouTube', url: 'https://www.youtube.com/@FGOchannel' },
  { label: 'TYPE-MOON · official catalogue', url: 'https://typemoon.com/' },
  { label: 'Steam · PC games', url: 'https://store.steampowered.com/' },
  { label: 'Fate/Grand Order · official', url: 'https://www.fate-go.com/' },
] as const;
