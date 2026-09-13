# ExileCompass Economy Add-on

Live economy values from [poe.ninja](https://poe.ninja) inside the ExileCompass
overlay: currency rates and item prices for both Path of Exile and Path of
Exile 2, following whichever game the overlay is set to.

## Add-on identity

- ID: `dev.juddisjudd.economy-addon`
- Name: `Economy`

## What it shows

- A league picker per game (from poe.ninja's league index).
- Category tabs — PoE1: currency, fragments, scarabs, divination cards,
  essences, oils, tattoos, runegrafts, fossils, resonators, delirium orbs,
  omens, artifacts, allflame embers, beasts, maps, unique maps/weapons/armour/
  accessories/flasks/jewels/relics/tinctures, cluster jewels, skill gems,
  ducats, astrolabes, enshrouding crystals, wombgifts, vials. PoE2: currency,
  fragments, runes, essences, soul cores, lineage supports, uncut gems,
  expedition, ritual, breach, delirium, abyss, idols, verisium, precursor
  tablets, unique weapons/armour/accessories/jewels/charms/flasks/tablets.
- Per row: icon, name (+ variant / links / tier), value in the league's main
  currency with a divine/exalted conversion, 7-day change, and a pin star.
  Pinned rows stay at the top across categories.
- A filter box, and a cap of 300 visible rows for the big lists.

Prices are cached per game/league/category for an hour and shown immediately
from cache while a refresh runs in the background; a failed refresh keeps the
cached values and says so.

## Permissions

- `storage.read` / `storage.write` — cached prices, pins, league and category
  choices.
- `game.read` — follow the overlay's PoE1/PoE2 switch.
- `network.fetch:poe.ninja` — the host performs the HTTPS requests on the
  add-on's behalf (sandboxed add-on panels have no origin, so they can't reach
  poe.ninja directly).
- `ui.panel` — the Economy panel/tab.

Requires ExileCompass 1.4.0 or newer (the first version whose add-on host
provides `net` and `game`).

## Local development

1. `npm install`
2. `npm run check` (type-check)
3. `npm run build` (bundles `src/panel.ts` → `dist/panel.js` with esbuild)

Install the built package into ExileCompass from Add-ons → Installed →
manual install, pointing at this folder's `plugin.manifest.json`.

## Publishing

1. Bump `version` in `plugin.manifest.json` and `package.json` (they must
   match).
2. Tag `vX.Y.Z` and push the tag — the `Release Addon` workflow type-checks,
   builds, packages `exilecompass-addon.zip`, and publishes a GitHub Release.
3. Update `latestVersion` in `exilecompass-registry`'s `registry.v1.json`.

Prices by poe.ninja. This add-on is not affiliated with poe.ninja or Grinding
Gear Games.
