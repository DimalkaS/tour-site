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
    kicker: 'Chapter I — The Ancient World',
    title: 'Where the Sun Was Born',
    body: 'Across the endless desert, the first light falls on stone that has waited five thousand years.',
  },

  pharaoh: {
    kicker: 'Chapter II — The Pharaoh',
    title: 'The Legacy of Ancient Egypt',
    body: 'Kings who built for eternity, and a legacy carried forward.',
  },

  guardian: {
    kicker: 'Chapter III — The Guardian',
    title: 'Enter the Kingdom',
    body: 'Anubis keeps watch at the threshold. Only those who seek knowledge may pass.',
  },

  symbols: {
    kicker: 'Chapter IV — The Sacred Symbols',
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

  about: {
    kicker: 'Chapter V — The Scroll',
    title: 'What is LEAD CS?',
    /** Edit freely — the first sentence was supplied by the organisers. */
    body: [
      'LEAD CS 13.0 is the annual leadership development seminar organized by AIESEC in University of Moratuwa.',
      'This two-day conference empowers ambitious undergraduates to discover, grow and lead with purpose.',
    ],
    facts: [
      { glyph: 'ra', value: '2', label: 'Days' },
      { glyph: 'ankh', value: 'Annual', label: 'Leadership seminar' },
      { glyph: 'falcon', value: 'AIESEC', label: 'University of Moratuwa' },
    ],
  },

  memories: {
    kicker: 'Chapter VI — The Chronicles',
    title: 'Memories of LEAD CS 12.0',
    body: 'Before the thirteenth chapter came the twelfth. These are the moments carved into our temple walls.',
    credit: 'Photographs by TINU · LEAD CS 12.0',
    /** Photos live in public/memories/ as <file>.webp + <file>-sm.webp */
    items: [
      { type: 'marker', text: 'Day one — the gates open' },
      { file: 'lcs12-02', caption: 'Voices from the stage', alt: 'A speaker addresses delegates on stage in front of the LEAD CS 12.0 backdrop' },
      { file: 'lcs12-01', caption: 'Thoughts put to paper', alt: 'A delegate writes on a sticky note during a session' },
      { file: 'lcs12-03', caption: 'Circles of conversation', alt: 'Delegates sit in a circle on the floor, deep in discussion' },
      { file: 'lcs12-06', caption: 'Ideas in motion', alt: 'Delegates in an animated group discussion beside partner banners' },
      { file: 'lcs12-09', caption: 'Puzzles and play', alt: 'Delegates huddled around a team activity, laughing' },
      { file: 'lcs12-12', caption: 'Finding your voice', alt: 'A delegate speaks into a microphone with a big smile', portrait: true },
      { type: 'marker', text: 'By the sea' },
      { file: 'lcs12-04', caption: 'Written in the sand', alt: 'Aerial view of delegates standing together on the beach in formation' },
      { file: 'lcs12-05', caption: 'Recognition at dusk', alt: 'Gifts being presented to delegates on the beach at dusk' },
      { type: 'marker', text: 'When night fell' },
      { file: 'lcs12-07', caption: 'The circle comes alive', alt: 'Delegates gathered in a circle cheering on dancers in the middle' },
      { file: 'lcs12-08', caption: 'Dance like the kingdom is watching', alt: 'Two delegates dancing in the hall while the crowd cheers' },
      { file: 'lcs12-10', caption: 'Moving as one', alt: 'A hall full of delegates dancing together' },
      { type: 'marker', text: 'One family' },
      { file: 'lcs12-11', caption: 'The team behind the legend', alt: 'The organising team in green and navy posing together with framed gifts' },
      { file: 'lcs12-13', caption: 'Until the next chapter', alt: 'The full LEAD CS 12.0 group photo, everyone pointing at the camera' },
    ],
  },

  identity: {
    kicker: 'Chapter VII — The Thirteenth Dynasty',
    line: 'Lead the legacy.',
  },

  details: {
    kicker: 'Chapter VIII — The Royal Decree',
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
    { id: 'about', label: 'The Scroll' },
    { id: 'memories', label: 'The Chronicles' },
    { id: 'identity', label: 'LEAD CS 13.0' },
    { id: 'details', label: 'Event Details' },
    { id: 'finale', label: 'The Legacy Begins' },
  ],
} as const
