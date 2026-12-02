/**
 * Stylised hieroglyph shapes drawn in a 24 × 24 box.
 * Shared by the React components (borders, floating particles) and by
 * scripts/generate-assets.ts, which bakes them into the SVG illustrations.
 */
export interface Glyph {
  name: string
  d: string
  evenodd?: boolean
}

export const GLYPHS: Glyph[] = [
  { name: 'ra', evenodd: true, d: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zm0 3a6 6 0 1 1 0 12a6 6 0 1 1 0-12zm0 4a2 2 0 1 0 0 4a2 2 0 1 0 0-4z' },
  { name: 'water', d: 'M1 13L4 10L7 13L10 10L13 13L16 10L19 13L22 10L23 11.5L19 15.5L16 12.5L13 15.5L10 12.5L7 15.5L4 12.5L2 14.5Z' },
  { name: 'reed', d: 'M12 2C15 6 16 12 13 18L13 22L11 22L11 18C8 12 9 6 12 2Z' },
  { name: 'falcon', d: 'M3 21L6.5 14.5C6 9 9 5 13 5C15 5 16 6 17 7L21 8L17 9.2C17 12 16 14 14.5 16L18.5 21Z' },
  { name: 'eye', evenodd: true, d: 'M2 12C6 7 18 7 22 12C18 16.5 6 16.5 2 12ZM12 9.4a2.6 2.6 0 1 0 0.01 0Z' },
  { name: 'ankh', evenodd: true, d: 'M12 2C15 2 16.5 4.5 16.5 7C16.5 9 15 10.5 14 11L20 11L20 13.5L13.3 13.5L14 22L10 22L10.7 13.5L4 13.5L4 11L10 11C9 10.5 7.5 9 7.5 7C7.5 4.5 9 2 12 2ZM12 4C10.7 4 9.8 5.3 9.8 7C9.8 8.6 10.8 9.8 12 10.2C13.2 9.8 14.2 8.6 14.2 7C14.2 5.3 13.3 4 12 4Z' },
  { name: 'loaf', d: 'M3 18C3 10.5 21 10.5 21 18Z' },
  { name: 'house', d: 'M3 5L21 5L21 19L14 19L14 16L18 16L18 8L6 8L6 19L3 19Z' },
  { name: 'cobra', d: 'M5 21L19 21L19 19L9 19C7 19 7 17 9 16C13 14 13 8 11 5C10 3 7 3 6 5L8 6C9 5 10 6 10 8C10 11 8 13 6 14C3 16 3 21 5 21Z' },
  { name: 'arm', d: 'M2 14L14 11C16 9 20 9 22 10L22 13L15 14L3 17Z' },
  { name: 'scarab', d: 'M12 3C14 3 15 4.5 15 6L17 5L18 6L15.5 8C17.5 9.5 18 12 18 14C18 18 15 21 12 21C9 21 6 18 6 14C6 12 6.5 9.5 8.5 8L6 6L7 5L9 6C9 4.5 10 3 12 3Z' },
  { name: 'feather', d: 'M10 22L10 8C10 4 13 2 15.5 2C14.5 5 14.5 9 12.3 12L12.3 22Z' },
  { name: 'djed', d: 'M6 3H18V4.6H6ZM6 6H18V7.6H15V9H18V10.6H15V12H18V13.6H15V22H9V13.6H6V12H9V10.6H6V9H9V7.6H6Z' },
  { name: 'lotus', d: 'M12 3C14 6 14.5 10 12 14C9.5 10 10 6 12 3ZM4 8C8 8 11 11 11.5 15C8 15 5 12 4 8ZM20 8C19 12 16 15 12.5 15C13 11 16 8 20 8ZM11 15H13V22H11Z' },
  { name: 'shen', evenodd: true, d: 'M12 2a8 8 0 1 0 0.01 0ZM12 5a5 5 0 1 1-0.01 0ZM4 19H20V22H4Z' },
  { name: 'wave3', d: 'M2 6H22V8H2ZM2 11H22V13H2ZM2 16H22V18H2Z' },
]

export const glyph = (name: string): Glyph => GLYPHS.find((g) => g.name === name) ?? GLYPHS[0]
