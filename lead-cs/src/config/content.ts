/**
 * ─────────────────────────────────────────────────────────────
 *  EDIT EVERYTHING HERE.
 *  All visible copy and event information lives in this file.
 *  Leave a detail value as '' to show “To be announced”.
 * ─────────────────────────────────────────────────────────────
 */

export const EVENT_NAME = 'LEAD CS 13.0' // must stay exactly this

export const CONTENT = {
  opening: {
    kicker: 'An ancient kingdom awakens',
    tagline: 'A journey through the legacy of Egypt',
    enter: 'Enter Experience',
  },

  ancient: {
    kicker: 'Scene 02 — The Ancient World',
    title: 'Where the Sun Was Born',
    body: 'Across the endless desert, the first light falls on stone that has waited five thousand years.',
  },

  pharaoh: {
    kicker: 'Scene 03 — The Pharaoh',
    title: 'The Legacy of Ancient Egypt',
    body: 'Kings who built for eternity, and a legacy carried forward.',
  },

  guardian: {
    kicker: 'Scene 04 — The Guardian of the Kingdom',
    title: 'Enter the Kingdom',
    body: 'Anubis keeps watch at the threshold. Only those who seek knowledge may pass.',
  },

  symbols: {
    kicker: 'Scene 05 — The Sacred Symbols',
    title: 'The Sacred Symbols',
    body: 'Six signs carved into every temple wall, each one a promise of power, life and rebirth.',
    items: [
      { key: 'eye', asset: 'eye_of_horus', name: 'Eye of Horus', meaning: 'Protection, healing and royal power.' },
      { key: 'ankh', asset: 'ankh', name: 'Ankh', meaning: 'The key of life itself.' },
      { key: 'scarab', asset: 'scarab', name: 'Golden Scarab', meaning: 'Khepri, who rolls the sun into each new dawn.' },
      { key: 'wings', asset: 'winged_sun', name: 'Winged Sun Disk', meaning: 'Divine protection spread across the sky.' },
      { key: 'lotus', asset: 'egyptian_lotus', name: 'Lotus', meaning: 'Creation, rising fresh from the waters each morning.' },
      { key: 'cobra', asset: 'cobra', name: 'Egyptian Cobra', meaning: 'The uraeus — sovereignty worn upon the crown.' },
    ],
  },

  identity: {
    kicker: 'Scene 06 — The Identity',
    line: 'Lead the legacy.',
  },

  details: {
    kicker: 'Scene 07 — The Royal Decree',
    title: 'Event Details',
    body: 'Inscribed in stone for all who answer the call.',
    placeholder: 'To be announced',
    items: [
      { key: 'date', glyph: 'ra', label: 'Date', value: '' },
      { key: 'time', glyph: 'water', label: 'Time', value: '' },
      { key: 'venue', glyph: 'house', label: 'Venue', value: '' },
      { key: 'organisers', glyph: 'falcon', label: 'Organisers', value: '' },
    ],
    registration: {
      label: 'Registration',
      /** Paste the registration form URL here. Empty = button shows “Opening soon”. */
      url: '',
      cta: 'Register Now',
      pending: 'Registration opening soon',
    },
  },

  finale: {
    title: 'The Legacy Begins',
    cta: 'Join the Journey',
    footer: 'All details are subject to official announcement.',
  },

  nav: [
    { id: 'opening', label: 'Opening' },
    { id: 'ancient', label: 'The Ancient World' },
    { id: 'pharaoh', label: 'The Pharaoh' },
    { id: 'guardian', label: 'The Guardian' },
    { id: 'symbols', label: 'Sacred Symbols' },
    { id: 'identity', label: 'The Identity' },
    { id: 'details', label: 'Event Details' },
    { id: 'finale', label: 'The Legacy Begins' },
  ],
} as const
