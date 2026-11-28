// The contract the ExileCompass host provides to an addon panel.
// The host runs your bundled panel inside a sandboxed iframe and calls the
// default-exported `mount(ctx)` once the panel is shown. Every capability is
// gated by a `permissions` entry in plugin.manifest.json.

export type AddonGame = 'poe1' | 'poe2';

/** A gem in an imported build's skill group. */
export interface AddonBuildGem {
  name: string;
  type: 'skill' | 'support' | 'spirit';
}

/** One linked skill group (the active gem plus its supports). */
export interface AddonBuildSkillGroup {
  mainSkill: string;
  mainType: AddonBuildGem['type'];
  supports: AddonBuildGem[];
}

/** One equipped item from an imported build. */
export interface AddonBuildItem {
  slot: string;
  name: string;
  base: string;
  rarity: 'Normal' | 'Magic' | 'Rare' | 'Unique';
  mods: string[];
  corrupted: boolean;
  quality?: number;
  itemLevel?: number;
  requirements?: { level?: number; str?: number; dex?: number; int?: number };
}

export interface AddonBuildSkillSet {
  id: string;
  name: string;
  skillGroups: AddonBuildSkillGroup[];
}

export interface AddonBuildItemSet {
  id: string;
  name: string;
  items: AddonBuildItem[];
}

export interface AddonBuild {
  className: string;
  ascendClassName: string;
  level: number;
  buildName?: string;
  source?: 'pob' | 'ggg';
  skillSets: AddonBuildSkillSet[];
  itemSets: AddonBuildItemSet[];
  activeSkillSet: number;
  activeItemSet: number;
  notes: string;
  importedAt: number;
}

export interface AddonFetchResponse {
  status: number;
  body: string;
  /** Unix ms when `body` was downloaded. Set by `fetchCached` from ExileCompass 1.6.8. */
  fetchedAt?: number;
}

export interface AddonHost {
  /**
   * Per-addon key/value storage, persisted by the host and namespaced to this
   * addon. Requires `storage.read` / `storage.write`.
   */
  storage: {
    get(key: string): Promise<string | null>;
    set(key: string, value: string): Promise<void>;
    /** Delete a key. Absent before ExileCompass 1.6.8. */
    remove?(key: string): Promise<void>;
  };
  /** The player's imported build. Requires `builds.read`. */
  builds: {
    getActive(): Promise<AddonBuild | null>;
    onChange(cb: (build: AddonBuild | null) => void): () => void;
  };
  /**
   * HTTPS GET performed by the host (the sandboxed iframe has an opaque origin,
   * so APIs without CORS headers are unreachable from it directly). The URL's
   * hostname must be covered by a `network.fetch:<host>` permission.
   * Absent on ExileCompass versions before the bridge existed.
   */
  net?: {
    fetch(url: string): Promise<AddonFetchResponse>;
    /**
     * Image fetch cached on disk by the host for about a week, returned as a
     * `data:` URL — the sandboxed panel can't use the browser's HTTP cache.
     * Absent before ExileCompass 1.4.1.
     */
    fetchImage?(url: string): Promise<string>;
    /**
     * GET cached on disk by the host for up to `maxAgeSeconds` (60 s minimum),
     * serving the stale copy when the network is down. Absent before
     * ExileCompass 1.5.0.
     */
    fetchCached?(url: string, maxAgeSeconds?: number): Promise<AddonFetchResponse>;
  };
  /**
   * Which game the overlay currently targets (the footer PoE1/PoE2 switch).
   * Requires `game.read`. Absent on older ExileCompass versions.
   */
  game?: {
    get(): Promise<AddonGame>;
    onChange(cb: (game: AddonGame) => void): () => void;
  };
}

export interface PanelContext {
  /** The root element to render your panel UI into. */
  root: HTMLElement;
  /** The host API bridge (postMessage under the hood). */
  host: AddonHost;
}

export type MountFn = (ctx: PanelContext) => void | Promise<void>;
