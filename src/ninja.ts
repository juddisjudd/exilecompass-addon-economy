// poe.ninja's (unofficial) economy API, normalised into one PriceTable shape
// for both games. Two endpoint families exist:
//   exchange overview  — currency-like things (currency, scarabs, essences…):
//                        values in the league's primary currency
//   stash item overview — item-like things (uniques, tablets, maps…): chaos +
//                        divine values on PoE1; on PoE2 the league's primary
//                        currency, the same shape as its exchange overviews
import type { AddonFetchResponse, AddonGame } from './types';

export type Fetch = (url: string) => Promise<AddonFetchResponse>;

export interface Category {
  id: string;
  label: string;
  kind: 'exchange' | 'item';
  type: string;
}

// Verified against the live API (Sep 2026); a type that stops returning lines
// just shows an empty table, it can't break anything.
export const CATEGORIES: Record<AddonGame, Category[]> = {
  poe1: [
    { id: 'currency', label: 'Currency', kind: 'exchange', type: 'Currency' },
    { id: 'fragment', label: 'Fragments', kind: 'exchange', type: 'Fragment' },
    { id: 'scarab', label: 'Scarabs', kind: 'exchange', type: 'Scarab' },
    { id: 'divcard', label: 'Div Cards', kind: 'exchange', type: 'DivinationCard' },
    { id: 'essence', label: 'Essences', kind: 'exchange', type: 'Essence' },
    { id: 'oil', label: 'Oils', kind: 'exchange', type: 'Oil' },
    { id: 'tattoo', label: 'Tattoos', kind: 'exchange', type: 'Tattoo' },
    { id: 'runegraft', label: 'Runegrafts', kind: 'exchange', type: 'Runegraft' },
    { id: 'fossil', label: 'Fossils', kind: 'exchange', type: 'Fossil' },
    { id: 'resonator', label: 'Resonators', kind: 'exchange', type: 'Resonator' },
    { id: 'delirium', label: 'Delirium Orbs', kind: 'exchange', type: 'DeliriumOrb' },
    { id: 'omen', label: 'Omens', kind: 'exchange', type: 'Omen' },
    { id: 'artifact', label: 'Artifacts', kind: 'exchange', type: 'Artifact' },
    { id: 'ember', label: 'Allflame Embers', kind: 'exchange', type: 'AllflameEmber' },
    { id: 'ducat', label: 'Ducats', kind: 'exchange', type: 'Ducat' },
    { id: 'astrolabe', label: 'Astrolabes', kind: 'exchange', type: 'Astrolabe' },
    { id: 'crystal', label: 'Enshrouding Crystals', kind: 'exchange', type: 'EnshroudingCrystal' },
    { id: 'beast', label: 'Beasts', kind: 'item', type: 'Beast' },
    { id: 'map', label: 'Maps', kind: 'item', type: 'Map' },
    { id: 'uniquemap', label: 'Unique Maps', kind: 'item', type: 'UniqueMap' },
    { id: 'blightedmap', label: 'Blighted Maps', kind: 'item', type: 'BlightedMap' },
    { id: 'invitation', label: 'Invitations', kind: 'item', type: 'Invitation' },
    { id: 'uweapon', label: 'Unique Weapons', kind: 'item', type: 'UniqueWeapon' },
    { id: 'uarmour', label: 'Unique Armour', kind: 'item', type: 'UniqueArmour' },
    { id: 'uaccessory', label: 'Unique Accessories', kind: 'item', type: 'UniqueAccessory' },
    { id: 'uflask', label: 'Unique Flasks', kind: 'item', type: 'UniqueFlask' },
    { id: 'ujewel', label: 'Unique Jewels', kind: 'item', type: 'UniqueJewel' },
    { id: 'urelic', label: 'Unique Relics', kind: 'item', type: 'UniqueRelic' },
    { id: 'utincture', label: 'Unique Tinctures', kind: 'item', type: 'UniqueTincture' },
    { id: 'wombgift', label: 'Wombgifts', kind: 'item', type: 'Wombgift' },
    { id: 'vial', label: 'Vials', kind: 'item', type: 'Vial' },
    { id: 'cluster', label: 'Cluster Jewels', kind: 'item', type: 'ClusterJewel' },
    { id: 'gem', label: 'Skill Gems', kind: 'item', type: 'SkillGem' },
  ],
  poe2: [
    { id: 'currency', label: 'Currency', kind: 'exchange', type: 'Currency' },
    { id: 'fragments', label: 'Fragments', kind: 'exchange', type: 'Fragments' },
    { id: 'runes', label: 'Runes', kind: 'exchange', type: 'Runes' },
    { id: 'essences', label: 'Essences', kind: 'exchange', type: 'Essences' },
    { id: 'soulcores', label: 'Soul Cores', kind: 'exchange', type: 'SoulCores' },
    { id: 'lineage', label: 'Lineage Supports', kind: 'exchange', type: 'LineageSupportGems' },
    { id: 'uncut', label: 'Uncut Gems', kind: 'exchange', type: 'UncutGems' },
    { id: 'expedition', label: 'Expedition', kind: 'exchange', type: 'Expedition' },
    { id: 'ritual', label: 'Ritual', kind: 'exchange', type: 'Ritual' },
    { id: 'breach', label: 'Breach', kind: 'exchange', type: 'Breach' },
    { id: 'delirium', label: 'Delirium', kind: 'exchange', type: 'Delirium' },
    { id: 'abyss', label: 'Abyss', kind: 'exchange', type: 'Abyss' },
    { id: 'idols', label: 'Idols', kind: 'exchange', type: 'Idols' },
    { id: 'verisium', label: 'Verisium', kind: 'exchange', type: 'Verisium' },
    { id: 'tablet', label: 'Precursor Tablets', kind: 'item', type: 'PrecursorTablets' },
    { id: 'uweapon', label: 'Unique Weapons', kind: 'item', type: 'UniqueWeapons' },
    { id: 'uarmour', label: 'Unique Armour', kind: 'item', type: 'UniqueArmours' },
    { id: 'uaccessory', label: 'Unique Accessories', kind: 'item', type: 'UniqueAccessories' },
    { id: 'ujewel', label: 'Unique Jewels', kind: 'item', type: 'UniqueJewels' },
    { id: 'ucharm', label: 'Unique Charms', kind: 'item', type: 'UniqueCharms' },
    { id: 'uflask', label: 'Unique Flasks', kind: 'item', type: 'UniqueFlasks' },
    { id: 'utablet', label: 'Unique Tablets', kind: 'item', type: 'UniqueTablets' },
  ],
};

export interface League {
  name: string;
  displayName: string;
}

export interface PriceLine {
  /** Stable id within its category (poe.ninja's id / detailsId). */
  key: string;
  name: string;
  /** Variant / links / tier / gem level — whatever disambiguates the row. */
  detail?: string;
  icon?: string;
  value: number;
  unit: string;
  alt?: { value: number; unit: string };
  /** 7-day change in percent. */
  change?: number;
  listings?: number;
}

export interface PriceTable {
  game: AddonGame;
  league: string;
  categoryId: string;
  fetchedAt: number;
  lines: PriceLine[];
}

interface CoreItem {
  id: string;
  name: string;
  image?: string;
  detailsId?: string;
}
interface ExchangeOverview {
  core?: { items?: CoreItem[]; rates?: Record<string, number>; primary?: string; secondary?: string };
  lines?: { id: string; primaryValue: number; sparkline?: { totalChange?: number } }[];
  items?: CoreItem[];
}
interface ItemOverviewLine {
  id: number;
  name: string;
  icon?: string;
  baseType?: string;
  variant?: string;
  links?: number;
  mapTier?: number;
  gemLevel?: number;
  gemQuality?: number;
  corrupted?: boolean;
  chaosValue?: number;
  divineValue?: number;
  /** PoE2 only: in `core.primary`, as the exchange overviews price things. */
  primaryValue?: number;
  listingCount?: number;
  sparkLine?: { totalChange?: number };
  detailsId?: string;
}
interface ItemOverview {
  core?: { primary?: string; secondary?: string; rates?: Record<string, number> };
  lines?: ItemOverviewLine[];
}

const NINJA = 'https://poe.ninja';
// Exchange-overview `image` paths are relative to GGG's image CDN, not to
// poe.ninja (where they 404); item overviews already carry full poecdn URLs.
const POECDN = 'https://web.poecdn.com';

export const UNIT_SHORT: Record<string, string> = {
  chaos: 'c',
  divine: 'div',
  exalted: 'ex',
  mirror: 'mir',
};

export function unitLabel(id: string): string {
  return UNIT_SHORT[id] ?? id;
}

export function categoryFor(game: AddonGame, id: string): Category | undefined {
  return CATEGORIES[game].find((c) => c.id === id);
}

async function getJson<T>(fetch: Fetch, url: string): Promise<{ data: T; fetchedAt: number }> {
  const res = await fetch(url);
  if (res.status !== 200) throw new Error(`poe.ninja returned HTTP ${res.status}`);
  try {
    return { data: JSON.parse(res.body) as T, fetchedAt: res.fetchedAt ?? Date.now() };
  } catch {
    throw new Error('poe.ninja returned something that is not JSON');
  }
}

/**
 * `economyLeagues` is already the live set — the retired ones sit in
 * `oldEconomyLeagues` — and it lists the newest league first. Its `indexed`
 * flag is not a usable filter: at a league start poe.ninja leaves the new
 * league `false` while it is still building the index, and every hardcore
 * league carries `false` permanently, so filtering on it left the picker
 * offering only the league that had just ended.
 *
 * Standard and Hardcore are dropped instead: they are where characters land
 * when a league ends, not economies anyone reads prices off. Same call the
 * price-check add-on makes (its PLAN.md §2.1).
 */
export async function fetchLeagues(fetch: Fetch, game: AddonGame): Promise<League[]> {
  const { data } = await getJson<{ economyLeagues?: { name: string; displayName?: string }[] }>(
    fetch,
    `${NINJA}/${game}/api/data/index-state`,
  );
  return (data.economyLeagues ?? [])
    .filter((l) => l.name !== 'Standard' && l.name !== 'Hardcore')
    .map((l) => ({ name: l.name, displayName: l.displayName || l.name }));
}

export async function fetchTable(fetch: Fetch, game: AddonGame, league: string, category: Category): Promise<PriceTable> {
  const path = category.kind === 'exchange' ? 'economy/exchange/current/overview' : 'economy/stash/current/item/overview';
  const url = `${NINJA}/${game}/api/${path}?league=${encodeURIComponent(league)}&type=${category.type}`;
  const { data, fetchedAt } = await getJson<unknown>(fetch, url);
  const lines = category.kind === 'exchange'
    ? parseExchange(data as ExchangeOverview, category)
    : parseItems(data as ItemOverview);
  lines.sort((a, b) => b.value - a.value);
  return { game, league, categoryId: category.id, fetchedAt, lines };
}

// Divination cards carry no image in the API; the CDN serves their art under
// the name with every word capitalised and punctuation dropped
// ("House of Mirrors" → HouseOfMirrors). A few cards use other file names —
// those images just fail to load and the panel drops them.
function exchangeIcon(meta: CoreItem | undefined, name: string, category: Category): string | undefined {
  if (meta?.image) return `${POECDN}${meta.image}`;
  if (category.type === 'DivinationCard') {
    const file = name
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join('')
      .replace(/[^A-Za-z0-9]/g, '');
    return `${POECDN}/image/divination-card/${file}.png`;
  }
  return undefined;
}

function parseExchange(data: ExchangeOverview, category: Category): PriceLine[] {
  const primary = data.core?.primary ?? 'chaos';
  const secondary = data.core?.secondary;
  const rate = secondary ? data.core?.rates?.[secondary] : undefined;
  const names = new Map<string, CoreItem>();
  for (const item of [...(data.core?.items ?? []), ...(data.items ?? [])]) names.set(item.id, item);

  return (data.lines ?? [])
    .filter((l) => typeof l.primaryValue === 'number' && l.primaryValue > 0)
    .map((l) => {
      const meta = names.get(l.id);
      const name = meta?.name ?? l.id;
      const line: PriceLine = {
        key: l.id,
        name,
        icon: exchangeIcon(meta, name, category),
        value: l.primaryValue,
        unit: primary,
        change: l.sparkline?.totalChange,
      };
      if (secondary && rate) line.alt = { value: l.primaryValue * rate, unit: secondary };
      return line;
    });
}

function itemDetail(l: ItemOverviewLine): string | undefined {
  const parts = [
    l.variant?.replace(/^[,\s]+/, ''),
    l.links ? `${l.links}L` : null,
    l.mapTier ? `T${l.mapTier}` : null,
    l.gemLevel ? `L${l.gemLevel}` : null,
    l.gemQuality ? `${l.gemQuality}%` : null,
    l.corrupted ? 'corrupted' : null,
  ].filter((p): p is string => !!p);
  return parts.length ? parts.join(' · ') : undefined;
}

function parseItems(data: ItemOverview): PriceLine[] {
  const primary = data.core?.primary;
  const secondary = data.core?.secondary;
  const rate = secondary ? data.core?.rates?.[secondary] : undefined;

  const lines: PriceLine[] = [];
  for (const l of data.lines ?? []) {
    const inPrimary = primary !== undefined && typeof l.primaryValue === 'number';
    const value = inPrimary ? l.primaryValue : l.chaosValue;
    if (typeof value !== 'number' || value <= 0) continue;
    const line: PriceLine = {
      key: l.detailsId ?? String(l.id),
      name: l.name,
      detail: itemDetail(l),
      icon: l.icon,
      value,
      unit: inPrimary ? primary : 'chaos',
      change: l.sparkLine?.totalChange,
      listings: l.listingCount,
    };
    if (inPrimary) {
      if (secondary && rate) line.alt = { value: value * rate, unit: secondary };
    } else if (l.divineValue && l.divineValue >= 1) {
      line.alt = { value: l.divineValue, unit: 'divine' };
    }
    lines.push(line);
  }
  return lines;
}

export function formatValue(v: number): string {
  if (!Number.isFinite(v)) return '—';
  if (v >= 1000) return Math.round(v).toLocaleString('en-US');
  if (v >= 100) return String(Math.round(v));
  if (v >= 10) return v.toFixed(1).replace(/\.0$/, '');
  if (v >= 1) return v.toFixed(2).replace(/\.?0+$/, '');
  return v.toPrecision(2).replace(/\.?0+$/, '');
}
