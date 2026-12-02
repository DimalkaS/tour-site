/**
 * Asset registry. Every illustration lives in public/assets/.
 * To use your own artwork, drop a transparent PNG/SVG into public/assets
 * and change the file name below — components never hard-code paths.
 */
const BASE = import.meta.env.BASE_URL

export const ASSETS = {
  pharaoh: 'pharaoh.svg',
  anubis: 'anubis.svg',
  horus_falcon: 'horus_falcon.svg',
  scarab: 'scarab.svg',
  eye_of_horus: 'eye_of_horus.svg',
  ankh: 'ankh.svg',
  winged_sun: 'winged_sun.svg',
  pyramids: 'pyramids.svg',
  sphinx: 'sphinx.svg',
  egyptian_lotus: 'egyptian_lotus.svg',
  cobra: 'cobra.svg',
  papyrus: 'papyrus.svg',
  egyptian_obelisk: 'egyptian_obelisk.svg',
  temple_columns: 'temple_columns.svg',
  hieroglyph_border: 'hieroglyph_border.svg',
  sun: 'sun.svg',
  bird: 'bird.svg',
} as const

export type AssetName = keyof typeof ASSETS

export const assetUrl = (name: AssetName) => `${BASE}assets/${ASSETS[name]}`
