import type { AddonGame, AddonHost, MountFn } from './types';
import {
  CATEGORIES,
  categoryFor,
  fetchLeagues,
  fetchTable,
  formatValue,
  unitLabel,
  type Category,
  type Fetch,
  type League,
  type PriceLine,
  type PriceTable,
} from './ninja';
import defaults from '../data/default.json';
// Game-file art names, same ones poe.ninja's image paths end in.
import chaosIcon from '../assets/currencyrerollrare.webp';
import divineIcon from '../assets/currencymodvalues.webp';
import exaltedIcon from '../assets/currencyaddmodtorare.webp';

const UNIT_ICONS: Record<string, string> = { chaos: chaosIcon, divine: divineIcon, exalted: exaltedIcon };

// poe.ninja refreshes roughly hourly; serve what we have and refresh in the
// background once it's older than this.
const TABLE_TTL_MS = 60 * 60 * 1000;
const LEAGUES_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_ROWS = 300;
const TABLES_DROPPED_KEY = 'tables-dropped.v1';

interface Pin {
  categoryId: string;
  key: string;
  name: string;
}

interface State {
  game: AddonGame;
  leagues: League[];
  league: string;
  categoryId: string;
  query: string;
  table: PriceTable | null;
  tables: Map<string, PriceTable>;
  pins: Pin[];
  status: string;
  error: string;
  loading: boolean;
}

const CSS = `
  .ec { display:flex; flex-direction:column; height:100%; gap:6px; font-size:11px; }
  .ec-bar { display:flex; align-items:center; gap:6px; flex-wrap:wrap; flex:0 0 auto; }
  .ec-game { font-weight:700; letter-spacing:.06em; text-transform:uppercase; font-size:10px; color:var(--c-primary);
    border:1px solid rgba(167,154,133,.4); padding:3px 6px; }
  .ec select, .ec input, .ec button { font:inherit; color:var(--c-primary); background:#121214;
    border:1px solid rgba(167,154,133,.34); padding:3px 6px; }
  .ec button { cursor:pointer; }
  .ec button:hover:not(:disabled) { border-color:rgba(237,230,213,.5); }
  .ec button:disabled { opacity:.4; cursor:default; }
  .ec-status { margin-left:auto; font-size:10px; color:var(--c-accent); }
  .ec-error { color:#e2333c; font-size:10.5px; flex:0 0 auto; }
  .ec-cats { display:flex; flex-wrap:wrap; gap:3px; flex:0 0 auto; }
  .ec-cat { padding:2px 7px; font-size:10px; font-weight:600; background:transparent; }
  .ec-cat.on { background:rgba(237,230,213,.14); border-color:rgba(237,230,213,.5); }
  .ec-search { width:100%; box-sizing:border-box; }
  .ec-list { flex:1 1 auto; min-height:0; overflow-y:auto; border:1px solid rgba(167,154,133,.18); }
  .ec-row { display:grid; grid-template-columns:18px minmax(0,1fr) auto auto 20px; gap:6px; align-items:center;
    padding:3px 6px; border-bottom:1px solid rgba(167,154,133,.1); }
  .ec-row:hover { background:rgba(167,154,133,.08); }
  .ec-row img { width:18px; height:18px; object-fit:contain; }
  .ec-name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .ec-detail { color:var(--c-accent); font-size:10px; }
  .ec-val { font-variant-numeric:tabular-nums; text-align:right; white-space:nowrap; font-weight:600; }
  .ec-alt { color:var(--c-accent); font-weight:400; font-size:10px; }
  .ec-unit { width:14px; height:14px; object-fit:contain; vertical-align:-3px; margin-left:2px; }
  .ec-chg { font-variant-numeric:tabular-nums; font-size:10px; min-width:42px; text-align:right; }
  .ec-up { color:#5fa372; } .ec-down { color:#e2333c; }
  .ec-pin { background:none; border:none; padding:0; color:rgba(167,154,133,.5); font-size:13px; line-height:1; }
  .ec-pin.on { color:#f2c14e; }
  .ec-section { font-size:9.5px; font-weight:700; letter-spacing:.07em; text-transform:uppercase; color:var(--c-accent);
    padding:4px 6px 2px; }
  .ec-empty { padding:10px 6px; color:var(--c-accent); font-style:italic; }
  .ec-foot { flex:0 0 auto; font-size:9.5px; color:var(--c-accent); display:flex; justify-content:space-between; }
`;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

function ago(ts: number): string {
  const min = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  return `${h} h ago`;
}

function matches(line: PriceLine, query: string): boolean {
  const q = query.trim().toLowerCase();
  return q === '' || line.name.toLowerCase().includes(q) || (line.detail?.toLowerCase().includes(q) ?? false);
}

const mount: MountFn = async ({ root, host }) => {
  root.innerHTML = '';
  const style = el('style');
  style.textContent = CSS;
  root.append(style);

  if (!host.net || !host.game) {
    root.append(el('p', 'ec-error', 'This add-on needs a newer ExileCompass (the host must provide network and game access).'));
    return;
  }
  const net = host.net;
  const gameApi = host.game;

  const state: State = {
    game: await gameApi.get(),
    leagues: [],
    league: '',
    categoryId: defaults.defaultCategory,
    query: '',
    table: null,
    tables: new Map(),
    pins: [],
    status: '',
    error: '',
    loading: false,
  };

  // ── storage helpers ──────────────────────────────────────────────────────
  const readJson = async <T>(key: string): Promise<T | null> => {
    const raw = await host.storage.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  };
  const writeJson = (key: string, value: unknown) => host.storage.set(key, JSON.stringify(value));
  const tableKey = (categoryId: string) => `table:${state.game}:${state.league}:${categoryId}`;

  // Price tables go to the host's disk cache: storage is one file every add-on shares, rewritten whole on each set.
  const tableFetch = (force: boolean): Fetch =>
    net.fetchCached ? (url) => net.fetchCached!(url, force ? 0 : TABLE_TTL_MS / 1000) : net.fetch;

  // Tables used to be kept in storage under `table:<game>:<league>:<category>`, and storage can't list its keys.
  async function storedTableKeys(): Promise<string[]> {
    if (await host.storage.get(TABLES_DROPPED_KEY)) return [];
    const keys: string[] = [];
    for (const game of ['poe1', 'poe2'] as const) {
      const leagues = new Set<string>();
      for (const key of [`leagues:${game}`, `leagues.v2:${game}`]) {
        for (const l of (await readJson<{ leagues?: League[] }>(key))?.leagues ?? []) leagues.add(l.name);
      }
      const saved = await host.storage.get(`league:${game}`);
      if (saved) leagues.add(saved);
      for (const league of leagues) for (const c of CATEGORIES[game]) keys.push(`table:${game}:${league}:${c.id}`);
      keys.push(`leagues:${game}`);
    }
    return keys;
  }

  async function dropStoredTables(keys: string[]): Promise<void> {
    if (keys.length === 0) return;
    const drop = (key: string) => (host.storage.remove ? host.storage.remove(key) : host.storage.set(key, ''));
    for (const key of keys) if (await host.storage.get(key)) await drop(key);
    await host.storage.set(TABLES_DROPPED_KEY, '1');
  }

  // ── data ─────────────────────────────────────────────────────────────────
  async function loadLeagues(force = false): Promise<void> {
    // v2: the old key can hold a list built with the dropped `indexed` filter,
    // and its 12 h TTL would keep a new league out of the picker for half a day.
    const key = `leagues.v2:${state.game}`;
    const cached = await readJson<{ fetchedAt: number; leagues: League[] }>(key);
    if (cached && !force && Date.now() - cached.fetchedAt < LEAGUES_TTL_MS) {
      state.leagues = cached.leagues;
    } else {
      try {
        state.leagues = await fetchLeagues(net.fetch, state.game);
        await writeJson(key, { fetchedAt: Date.now(), leagues: state.leagues });
      } catch (e) {
        state.leagues = cached?.leagues ?? [];
        state.error = `Could not load leagues: ${(e as Error).message}`;
      }
    }
    const saved = await host.storage.get(`league:${state.game}`);
    const known = state.leagues.map((l) => l.name);
    state.league = saved && known.includes(saved) ? saved : (known[0] ?? saved ?? 'Standard');
  }

  async function loadTable(category: Category, force = false): Promise<PriceTable | null> {
    const key = tableKey(category.id);
    let table = state.tables.get(key);
    const stale = !table || Date.now() - table.fetchedAt > TABLE_TTL_MS;
    if (table && !stale && !force) return table;

    state.error = '';
    // A disk-cache hit returns in milliseconds; showing "Loading…" for it would only flicker.
    const showLoading = setTimeout(() => {
      state.loading = true;
      render();
    }, 150);
    try {
      table = await fetchTable(tableFetch(force), state.game, state.league, category);
      state.tables.set(key, table);
    } catch (e) {
      state.error = `${category.label}: ${(e as Error).message}${table ? ' — showing cached prices' : ''}`;
    } finally {
      clearTimeout(showLoading);
      state.loading = false;
    }
    return table ?? null;
  }

  async function showCategory(id: string, force = false): Promise<void> {
    const category = categoryFor(state.game, id) ?? CATEGORIES[state.game][0];
    state.categoryId = category.id;
    await host.storage.set(`cat:${state.game}`, category.id);
    state.table = await loadTable(category, force);
    render();
  }

  async function refreshPinned(): Promise<void> {
    const ids = [...new Set(state.pins.map((p) => p.categoryId))].filter((id) => id !== state.categoryId);
    for (const id of ids) {
      const category = categoryFor(state.game, id);
      if (category) await loadTable(category);
    }
    render();
  }

  async function switchGame(game: AddonGame): Promise<void> {
    state.game = game;
    state.table = null;
    state.query = '';
    state.error = '';
    state.pins = (await readJson<Pin[]>(`pins:${game}`)) ?? [];
    await loadLeagues();
    const savedCat = await host.storage.get(`cat:${game}`);
    await showCategory(savedCat ?? defaults.defaultCategory);
    void refreshPinned();
  }

  async function togglePin(categoryId: string, line: PriceLine): Promise<void> {
    const idx = state.pins.findIndex((p) => p.categoryId === categoryId && p.key === line.key);
    if (idx >= 0) state.pins.splice(idx, 1);
    else state.pins.push({ categoryId, key: line.key, name: line.name });
    await writeJson(`pins:${state.game}`, state.pins);
    render();
  }

  // ── rendering ────────────────────────────────────────────────────────────
  const shell = el('div', 'ec');
  root.append(shell);

  // Icons go through the host's disk cache when it offers one; older hosts
  // (and any failed fetch) fall back to the CDN URL.
  const iconCache = new Map<string, Promise<string>>();
  function resolveIcon(url: string): Promise<string> {
    if (!net.fetchImage) return Promise.resolve(url);
    let p = iconCache.get(url);
    if (!p) {
      p = net.fetchImage(url).catch(() => url);
      iconCache.set(url, p);
    }
    return p;
  }

  function unitNode(unit: string): Node {
    const src = UNIT_ICONS[unit];
    if (!src) return document.createTextNode(` ${unitLabel(unit)}`);
    const img = el('img', 'ec-unit');
    img.src = src;
    img.alt = unitLabel(unit);
    img.title = unit;
    return img;
  }

  function valueCell(line: PriceLine): HTMLElement {
    const cell = el('div', 'ec-val');
    cell.append(formatValue(line.value), unitNode(line.unit));
    if (line.alt && line.alt.value >= 1 && line.alt.unit !== line.unit) {
      const alt = el('span', 'ec-alt');
      alt.append(' (', formatValue(line.alt.value), unitNode(line.alt.unit), ')');
      cell.append(alt);
    }
    return cell;
  }

  function row(categoryId: string, line: PriceLine): HTMLElement {
    const r = el('div', 'ec-row');
    const icon = el('div');
    if (line.icon) {
      const img = el('img');
      img.alt = '';
      img.loading = 'lazy';
      img.onerror = () => img.remove();
      void resolveIcon(line.icon).then((src) => {
        img.src = src;
      });
      icon.append(img);
    }
    const name = el('div', 'ec-name');
    name.append(line.name);
    if (line.detail) name.append(' ', el('span', 'ec-detail', line.detail));
    name.title = line.listings ? `${line.name} · ${line.listings} listings` : line.name;

    const chg = el('div', 'ec-chg');
    if (typeof line.change === 'number' && line.change !== 0) {
      chg.textContent = `${line.change > 0 ? '+' : ''}${line.change.toFixed(1)}%`;
      chg.classList.add(line.change > 0 ? 'ec-up' : 'ec-down');
    }

    const pinned = state.pins.some((p) => p.categoryId === categoryId && p.key === line.key);
    const pin = el('button', `ec-pin${pinned ? ' on' : ''}`, pinned ? '★' : '☆');
    pin.type = 'button';
    pin.title = pinned ? 'Unpin' : 'Pin to the top';
    pin.addEventListener('click', () => void togglePin(categoryId, line));

    r.append(icon, name, valueCell(line), chg, pin);
    return r;
  }

  function render(): void {
    shell.innerHTML = '';

    const bar = el('div', 'ec-bar');
    bar.append(el('span', 'ec-game', state.game === 'poe1' ? 'PoE 1' : 'PoE 2'));

    const leagueSel = el('select');
    const names = state.leagues.length ? state.leagues : [{ name: state.league, displayName: state.league }];
    for (const l of names) {
      const opt = el('option', undefined, l.displayName);
      opt.value = l.name;
      opt.selected = l.name === state.league;
      leagueSel.append(opt);
    }
    leagueSel.addEventListener('change', () => {
      state.league = leagueSel.value;
      void host.storage.set(`league:${state.game}`, state.league).then(() => showCategory(state.categoryId));
    });
    bar.append(leagueSel);

    const refresh = el('button', undefined, state.loading ? 'Loading…' : 'Refresh');
    refresh.type = 'button';
    refresh.disabled = state.loading;
    refresh.addEventListener('click', () => void showCategory(state.categoryId, true));
    bar.append(refresh);

    const status = el('span', 'ec-status', state.table ? `updated ${ago(state.table.fetchedAt)}` : '');
    bar.append(status);
    shell.append(bar);

    if (state.error) shell.append(el('div', 'ec-error', state.error));

    const cats = el('div', 'ec-cats');
    for (const c of CATEGORIES[state.game]) {
      const b = el('button', `ec-cat${c.id === state.categoryId ? ' on' : ''}`, c.label);
      b.type = 'button';
      b.addEventListener('click', () => void showCategory(c.id));
      cats.append(b);
    }
    shell.append(cats);

    const search = el('input', 'ec-search');
    search.type = 'search';
    search.placeholder = 'Filter…';
    search.value = state.query;
    search.spellcheck = false;
    search.addEventListener('input', () => {
      state.query = search.value;
      renderList();
    });
    shell.append(search);

    const list = el('div', 'ec-list');
    shell.append(list);

    const foot = el('div', 'ec-foot');
    foot.append(el('span', undefined, 'Prices by poe.ninja'), el('span', undefined, state.league));
    shell.append(foot);

    function renderList(): void {
      list.innerHTML = '';
      if (state.pins.length && state.query.trim() === '') {
        list.append(el('div', 'ec-section', 'Pinned'));
        for (const p of state.pins) {
          const table = state.tables.get(tableKey(p.categoryId));
          const line = table?.lines.find((l) => l.key === p.key);
          if (line) list.append(row(p.categoryId, line));
          else {
            const label = categoryFor(state.game, p.categoryId)?.label ?? p.categoryId;
            const r = el('div', 'ec-row');
            const name = el('div', 'ec-name', p.name);
            name.append(' ', el('span', 'ec-detail', `${label} · not loaded`));
            const pin = el('button', 'ec-pin on', '★');
            pin.type = 'button';
            pin.addEventListener('click', () => void togglePin(p.categoryId, { key: p.key, name: p.name, value: 0, unit: '' }));
            r.append(el('div'), name, el('div'), el('div'), pin);
            list.append(r);
          }
        }
        list.append(el('div', 'ec-section', categoryFor(state.game, state.categoryId)?.label ?? ''));
      }

      const lines = state.table?.lines.filter((l) => matches(l, state.query)) ?? [];
      if (!state.table) {
        list.append(el('div', 'ec-empty', state.loading ? 'Loading prices…' : 'No prices loaded.'));
        return;
      }
      if (lines.length === 0) {
        list.append(el('div', 'ec-empty', 'Nothing matches.'));
        return;
      }
      for (const line of lines.slice(0, MAX_ROWS)) list.append(row(state.categoryId, line));
      if (lines.length > MAX_ROWS) {
        list.append(el('div', 'ec-empty', `Showing ${MAX_ROWS} of ${lines.length} — narrow the filter to see the rest.`));
      }
    }
    renderList();
  }

  render();
  gameApi.onChange((game) => void switchGame(game));
  // Collected before switchGame, whose league refresh overwrites the list that names the ended leagues.
  void dropStoredTables(await storedTableKeys());
  await switchGame(state.game);
};

export default mount;
