export type MediaFormatLabel =
  | 'TV Anime'
  | 'Movie'
  | 'OVA'
  | 'ONA'
  | 'Special'
  | 'Short'
  | 'Recap'
  | 'Promotional Animation'
  | 'TV Commercial'
  | 'Web Commercial'
  | 'Anniversary Film'
  | 'Opening Animation'
  | 'Music Video'
  | 'Visual Novel'
  | 'Game'
  | 'Manga'
  | 'Light Novel'
  | 'Novel'
  | 'Drama CD'
  | 'Audio Drama'
  | 'Other';

export type MediaRelation = 'Original Source' | 'Adaptation' | 'Companion' | 'Spin-off';

export interface MediaAvailabilityItem {
  label: MediaFormatLabel;
  relation: MediaRelation;
}

export interface CharacterInfo {
  name: string;
  role: string;
  portrait: string | null;
}

export type FranchiseGroup =
  | 'Fate'
  | 'Fate/Grand Order'
  | 'Prisma☆Illya'
  | 'EXTRA / Moon Cell'
  | 'Wider Type-Moon';

export type ContinuityId =
  | 'Fuyuki / stay night'
  | 'El-Melloi II'
  | 'Fuyuki Comedy & Crossovers'
  | 'Fate/strange Fake'
  | 'Fate/Prototype'
  | 'Fate/Apocrypha'
  | 'Alternate Fate Histories'
  | 'Prisma☆Illya'
  | 'EXTRA / Moon Cell'
  | 'Fate/Grand Order'
  | 'Fate/Grand Order Comedy'
  | 'Fate/Grand Order Promotional'
  | 'Standalone Fate Games'
  | 'Kara no Kyoukai'
  | 'Tsukihime / Melty Blood'
  | 'Mahoutsukai no Yoru'
  | 'TYPE-MOON Crossovers';

export type PriorityTier = 'essential' | 'optional' | 'bonus';
export type VerificationStatus = 'confirmed' | 'research-pending';
export type CanonStatus =
  | 'Mainline'
  | 'Alternate Timeline'
  | 'Parallel Route'
  | 'Side Story'
  | 'Adaptation / Recap'
  | 'Promotional'
  | 'Parody / Non-Canon'
  | 'Wider Nasuverse';

export interface SourceLink {
  label: string;
  url: string;
}

export interface FateEntry {
  /** Permanent, unique string identifier — never derived from array position */
  id: string;
  /** Legacy numeric index (0..52) for the original 53 entries only */
  legacyIndex?: number;
  /** Display section (retains original 7 sections + dedicated Promotional Animation & expanded anime sections) */
  section: string;
  /** Canonical display title */
  name: string;
  /** Official Japanese title (if known) */
  japaneseTitle?: string;
  /** Alternate/common English or romanized titles for search */
  alternateTitles?: string[];
  /** Human-readable release date or release window */
  releaseDate: string;
  /** Sortable release year (e.g. 2006, 2026) or null if unverified */
  releaseYear: number | null;
  /** In-universe story era / setting description */
  storyEra: string;
  /** Numeric sort key for story chronology (smaller = earlier in-universe, 9000+ = non-chronological/meta) */
  storyOrder: number;
  /** Numeric sort key for recommended watch/read order */
  recommendedOrder: number;
  /** Primary franchise grouping */
  franchise: FranchiseGroup;
  /** Specific continuity / universe */
  continuity: ContinuityId;
  /** Timeline group label shown in Continuity View */
  timelineGroup: string;
  /** Media formats text tags (preserved from original where applicable) */
  formats: string[];
  /** Short classification label (e.g. 'Prequel · core', 'TV Special', 'Recap Episode') */
  type: string;
  /** Detailed description */
  desc: string;
  /** Legal access links */
  links: [string, string][];
  /** Verification & reference source URLs */
  sourceLinks: SourceLink[];
  /** Regional/legal access notes */
  access: string;
  /** Verified cover image URL or null when unavailable */
  coverImage: string | null;
  coverAspect: 'portrait' | 'landscape';
  coverSourceLabel: string;
  /** Structured media availability badges */
  mediaAvailability: MediaAvailabilityItem[];
  /** Primary characters appearing in this specific work */
  characters: CharacterInfo[];
  /** Permanent IDs of prerequisite entries (informational, never blocks browsing) */
  prerequisites: string[];
  /** Optional spoiler warning shown in detail modal & card indicator */
  spoilers?: string;
  /** Essential / Optional / Bonus priority tier */
  priority: PriorityTier;
  /** Canon / continuity status */
  canonStatus: CanonStatus;
  /** Verification status — never fabricate unverified data */
  verificationStatus: VerificationStatus;
  /** Parent entry ID if this item is a trackable child inside a collection */
  parentId?: string;
  /** Marks parent collection cards that expand into individually trackable child entries */
  isCollection?: boolean;
  /** Audit note documenting corrections applied from original 53-entry archive */
  auditNote?: string;
}

export type SortViewMode = 'recommended' | 'story' | 'release' | 'continuity';
