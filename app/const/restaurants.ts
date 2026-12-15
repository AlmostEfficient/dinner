export type Restaurant = {
  id: string // Stable dinner time ID, including when a venue changes provider
  name: string
  url: string
  area: string
  food: [number, number] // Estimated NZD per person, excluding drinks
  setMenu?: { from: number; prices: [number, number]; through?: number; after?: [number, number] }
  group: string
  notes?: string
  byo?: string
  email?: string
  phone?: string
  groupUrl?: string
  contactFrom?: number
  source?: string
} & (
  | { provider: 'nowbookit'; accountId: string }
  | { provider: 'resdiary'; providerId: string; widgetId?: string }
  | { provider: 'tablebuzz'; providerId: string }
  | { provider: 'sevenrooms'; providerId: string }
)

export const RESTAURANTS: Restaurant[] = [
  {
    id: '9643',
    accountId: 'b4527aa6-694c-40f9-b9ec-b81894638b42',
    setMenu: { from: 12, prices: [65, 65] },
    name: "Elmo's",
    area: 'Ponsonby',
    provider: 'nowbookit',
    url: 'https://www.elmos.co.nz/bookings',
    food: [40, 60],
    group: '12+ must share the $65 set menu. Email for 17+.',
    notes: 'Tables for two are walk-in only Thursday to Saturday.',
    contactFrom: 17,
    email: 'hello@elmos.co.nz',
    source: 'https://www.elmos.co.nz/s/Elmos-Set-Menu-l5n2.pdf',
  },
  {
    id: 'bali-nights',
    name: 'Bali Nights',
    area: 'Ponsonby',
    provider: 'tablebuzz',
    providerId: '83fc2acb-0969-46ef-ab7c-8a431aaf86ab',
    url: 'https://www.balinights.co/contact',
    food: [24, 32],
    notes: 'The $60 Balinese or vegan rijsttafel feeds 2–3. Nasi campur $25.',
    byo: '$10 per wine bottle or six-pack, $5 per soju bottle. One per person with a main. 90 minutes.',
    group: 'Request a group booking for 8+. One long table seats up to 25.',
    contactFrom: 8,
    groupUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSewzwOlk82VCcolJj8meM9UYq7O8RqjpikfbYHKn737edtVyw/viewform',
    email: 'hello@balinights.co',
    phone: '021 066 0015',
    source: 'https://www.balinights.co/s/Bali-Nights-2026.pdf',
  },
  {
    id: '391',
    accountId: '6d249e01-be52-421c-a01a-638d2608efb7',
    name: "Coco's Cantina",
    area: 'K Road',
    provider: 'nowbookit',
    url: 'https://www.cocoscantina.co.nz/bookings',
    food: [40, 60],
    group: 'Book up to 12 online. Email for 13+ or for 12+ at happy hour.',
    notes:
      'Main room classics $60. Upstairs private room for 12–18, sharing menus $75–105. Stairs only.',
    contactFrom: 13,
    email: 'info@cocoscantina.co.nz',
    source: 'https://www.cocoscantina.co.nz/menu',
  },
  {
    id: 'java',
    name: 'Java',
    area: 'K Road',
    provider: 'tablebuzz',
    providerId: 'f1082235-0c6b-4314-81d9-416942fdd2ee',
    url: 'https://www.itsjava.co/bookings',
    food: [23, 30],
    notes: 'Chicken nasi goreng $22.50 or beef rendang fried rice $28.',
    byo: 'One bottle or six-pack per person with food. 90 minutes.',
    group: 'For 8+, submit a group request and wait for email confirmation.',
    contactFrom: 8,
    groupUrl: 'https://forms.gle/ziTfFWPrwc2HbH78A',
    email: 'hello@itsjava.co',
    phone: '021 144 9994',
    source: 'https://www.itsjava.co/s/Java-Menu-2026.pdf',
  },
  {
    id: '4465',
    accountId: 'e8dc4ce1-3dfc-479d-a8fa-870705e8ec0a',
    setMenu: { from: 7, prices: [85, 110], through: 13, after: [110, 110] },
    name: 'Gemmayze Street',
    area: 'K Road',
    provider: 'nowbookit',
    url: 'https://www.gemmayzestreet.co.nz/book',
    food: [65, 110],
    group:
      'Email for 11+. Groups of 7+ share a set menu and pay one bill. Three courses $85 up to 13 guests, four courses $110.',
    notes: 'À la carte or two courses for $65 up to 6. Private events seat 30–90.',
    contactFrom: 11,
    byo: 'No',
    email: 'gemmayzestreet@gmail.com',
    source: 'https://www.gemmayzestreet.co.nz/s/Gemmayze-St-events-May-2025.pdf',
  },
  {
    id: 'gojo',
    name: 'Gojo Ethiopian Eatery',
    area: 'New Lynn',
    provider: 'resdiary',
    providerId: 'gojoethiopianeatery',
    url: 'https://gojoeatery.co.nz/reservation/',
    food: [22, 30],
    notes: 'Red lentil stew $22, chicken stew $28 or a vegan platter $30.',
    group: 'The $85 vegan platter serves three. Contact Gojo for larger groups.',
    email: 'gojoeatery@gmail.com',
    phone: '022 676 5798',
    source: 'https://gojoeatery.co.nz/menu/',
  },
  {
    id: '7400',
    accountId: '0fc786ea-ab6f-4730-ad43-974c4dae310d',
    setMenu: { from: 7, prices: [75, 75], through: 14 },
    name: 'Ooh-fa',
    area: 'Mt Eden',
    provider: 'nowbookit',
    url: 'https://oohfa.co.nz/Bookings',
    food: [40, 60],
    group: '7–14 guests share a $75 set menu over 2½ hours. Email for 11+.',
    notes: '90 minutes for two, 2 hours for 3–6. Email dietary requirements ahead.',
    contactFrom: 11,
    email: 'hello@oohfa.co.nz',
    source: 'https://oohfa.co.nz/group-dining',
  },
  {
    id: 'kiss-kiss',
    name: 'Kiss Kiss',
    area: 'Balmoral',
    provider: 'tablebuzz',
    providerId: '81317ef4-1dca-4bb1-bacd-21791fa30308',
    url: 'https://www.kisskisseatery.com/booking/',
    food: [20, 30],
    notes: 'Lemongrass chicken rice $19.90. Chicken pad see ew $24.90.',
    group: 'Book up to 20 online. Email for 21+.',
    contactFrom: 21,
    email: 'kisskisseatery@outlook.com',
    phone: '09 600 3076',
    source: 'https://www.kisskisseatery.com/menu/',
  },
  {
    id: '10184',
    accountId: '20a1541c-40be-459c-98c4-54b30d80f36b',
    name: 'Tempero',
    area: 'K Road',
    provider: 'nowbookit',
    url: 'https://www.temperoakl.com/reserve',
    food: [65, 95],
    group: 'Email for 8+ with dietary needs. A tailored sharing menu is required.',
    notes:
      'Exclusive hire seats 44. $40 per person card guarantee for late cancellations within 24 hours or no-shows.',
    email: 'tempero.akl@gmail.com',
    phone: '09 218 2011',
    contactFrom: 8,
    source: 'https://www.temperoakl.com/temperofoodmenu',
  },
  {
    id: '3687',
    name: 'Onslow',
    area: 'City Centre',
    provider: 'sevenrooms',
    providerId: 'onslow',
    url: 'https://www.onslow.nz/reservations/',
    food: [90, 135],
    group: 'Online up to 12 Monday–Saturday or 22 Sunday. Email for 16+ and events.',
    notes: 'Group menus available from 11 guests.',
    byo: 'No, per Best Restaurants NZ',
    email: 'functions@onslow.nz',
    phone: '09 930 9123',
    contactFrom: 16,
    source: 'https://www.onslow.nz/menus/',
  },
  {
    id: '5672',
    accountId: '844d9152-1509-4ef0-856d-66d3b5d760c9',
    name: 'Atelier',
    area: 'K Road',
    provider: 'nowbookit',
    url: 'https://www.atelierkrd.co.nz/reservations',
    food: [60, 85],
    group: 'Book up to 12 online. Call or email for 13+ or functions.',
    notes: 'Tasting menu $85. Book up to three months ahead and add dietary needs in the notes.',
    byo: 'No, per Best Restaurants NZ',
    phone: '027 269 9306',
    contactFrom: 13,
    email: 'bookings@atelierkrd.co.nz',
    source: 'https://www.atelierkrd.co.nz/menu',
  },
  {
    id: '4052',
    setMenu: { from: 8, prices: [85, 85] },
    name: 'Ada',
    area: 'Grey Lynn',
    provider: 'resdiary',
    providerId: 'AdaRestaurant',
    widgetId: '12502',
    url: 'https://www.adarestaurant.co.nz/book-a-table',
    food: [65, 85],
    group: 'Email or call for 8+. The $85 sharing menu is required.',
    notes: 'Two-hour tables. Street parking only.',
    byo: 'No, per Best Restaurants NZ',
    contactFrom: 8,
    email: 'bookings@adarestaurant.co.nz',
    phone: '09 266 8368',
    source: 'https://www.adarestaurant.co.nz/menu',
  },
  {
    id: '12110',
    accountId: '4d72ad87-e703-45c0-9176-4a955eb968b9',
    name: 'San Ray',
    area: 'Ponsonby',
    provider: 'nowbookit',
    url: 'https://bookings.nowbookit.com/?accountid=4d72ad87-e703-45c0-9176-4a955eb968b9&venueid=12110',
    food: [55, 80],
    group: 'Set menu available for 8+. Email or call for 9+. Private dining room seats up to 18.',
    notes: 'Dinner Tuesday–Saturday. Monday by request.',
    contactFrom: 9,
    email: 'hello@sanray.nz',
    phone: '09 360 0486',
    source: 'https://sanray.nz/',
  },
  {
    id: '4812',
    accountId: '62045232-8b36-4080-b5c1-9c86c637aaea',
    name: 'Bar Magda',
    area: 'Newton',
    provider: 'nowbookit',
    url: 'https://www.barmagda.co.nz/reservations',
    food: [65, 88],
    group: 'Email for 11+. Two-hour tables. Private room seats 30 or 50 with the bistro.',
    byo: 'Wine Sunday and Monday. Under 10 guests pay $15 each, waived with the feast. For 10+, set menu and $10 each. Wine clubs of 10+ can also arrange Wednesday or Thursday with the feast and $15 corkage each.',
    contactFrom: 11,
    email: 'hi@barmagda.co.nz',
    phone: '021 127 9377',
    source: 'https://www.barmagda.co.nz/byo-restaurant',
  },
  {
    id: '7601',
    accountId: '4dc36789-abaa-4e2d-9208-c0b3f0ca7601',
    name: 'Beau',
    area: 'Ponsonby',
    provider: 'nowbookit',
    url: 'https://www.beauponsonby.co.nz/bookings/',
    food: [55, 80],
    group:
      'Thursday–Saturday dinner bookings start at 7. Smaller groups can walk in. Set menus offered for 9+. Email for 11+.',
    contactFrom: 11,
    email: 'kiaora@beauponsonby.co.nz',
    notes:
      'Limited Tuesday and Wednesday bookings. Private dining seats 22 comfortably or 25 at a squeeze.',
    source: 'https://www.beauponsonby.co.nz/private-dining',
  },
  {
    id: '2091',
    accountId: '098703f1-0041-41b9-936c-97d84639e1e4',
    name: 'Forest',
    area: 'Mt Eden',
    provider: 'nowbookit',
    url: 'https://www.forestrestaurant.co.nz/',
    food: [50, 75],
    group:
      'Email or text for 7+. Vegetarian sharing plates with vegan and gluten-free options. Book a month ahead.',
    notes:
      'Thursday–Saturday. Tables for 1 hour 45 minutes. $50 per person for no-shows or cancellations within 12 hours.',
    contactFrom: 7,
    email: 'hello@forestrestaurant.co.nz',
    phone: '021 0901 3352',
    source: 'https://www.forestrestaurant.co.nz/faqs',
  },
  {
    id: '4046',
    accountId: '0fc786ea-ab6f-4730-ad43-974c4dae310d',
    setMenu: { from: 8, prices: [60, 60], through: 15 },
    name: 'Pici',
    area: 'K Road',
    provider: 'nowbookit',
    url: 'https://www.picipasta.co.nz/bookings',
    food: [40, 60],
    group: 'Email for 8–15 guests. The three-course set menu is $60 per person.',
    email: 'ciao@picipasta.co.nz',
    contactFrom: 8,
  },
  {
    id: '14925',
    accountId: '0fc786ea-ab6f-4730-ad43-974c4dae310d',
    name: 'Den Ramen Bar',
    area: 'Newton',
    provider: 'nowbookit',
    url: 'https://www.denramen.co.nz/bookings-page',
    food: [26, 40],
    group: 'Email for 5+. Larger groups may be seated at the bar.',
    notes: '60 minutes for ramen or 90 minutes with snacks. Some seats are held for walk-ins.',
    contactFrom: 5,
    email: 'slurp@denramen.co.nz',
    source: 'https://www.denramen.co.nz/fooddrinks',
  },
  {
    id: '8016',
    accountId: 'eea76ecb-227d-4948-acae-864b596fecd6',
    setMenu: { from: 11, prices: [120, 130] },
    name: 'Bossi',
    url: 'https://www.bossi.co.nz/#booking',
    provider: 'nowbookit',
    area: 'City Centre',
    food: [65, 100],
    contactFrom: 11,
    group:
      'Email for 11+. $120 or $130 set menu for 11+. Private mezzanine seats 11–36 with a minimum spend. Full venue hire is available.',
    byo: 'No, per Best Restaurants NZ',
    email: 'info@bossi.co.nz',
    phone: '09 948 0906',
    source: 'https://www.bossi.co.nz/restaurantmenu/setmenu',
  },
  {
    id: '13584',
    accountId: '80773011-9a3c-486f-9a2f-e8272b637d20',
    name: 'Apéro',
    url: 'https://www.apero.co.nz/reservations',
    provider: 'nowbookit',
    area: 'K Road',
    food: [45, 75],
    group: 'Book online for up to 6. Email or call for 7–38 guests.',
    notes:
      'Card required for 5+. Same-day online bookings close at 4:30 pm. Call for tables after that.',
    email: 'info@apero.co.nz',
    phone: '09 373 4778',
    contactFrom: 7,
    source: 'https://www.apero.co.nz/food',
  },
  {
    id: '4360',
    accountId: 'fc15b787-1757-4aa7-8160-b390b6776ea2',
    setMenu: { from: 6, prices: [150, 150] },
    name: 'Mr Morris',
    url: 'https://www.mrmorris.nz/reservations/',
    provider: 'nowbookit',
    area: 'Britomart',
    food: [65, 110],
    contactFrom: 8,
    group:
      'Call or email for 8+. The $150 Kitchen Experience menu applies to groups of 6+. Email for details or to book private dining for up to 28 seated.',
    notes: 'Some bookings require a $40 per person card hold.',
    byo: 'No, per Best Restaurants NZ',
    email: 'eat@mrmorris.nz',
    phone: '09 869 5522',
    source: 'https://www.mrmorris.nz/private-dining/',
  },
  {
    id: '2692',
    accountId: '4d72ad87-e703-45c0-9176-4a955eb968b9',
    setMenu: { from: 8, prices: [110, 110] },
    name: 'Cazador',
    url: 'https://www.cazador.co.nz/restaurant',
    provider: 'nowbookit',
    area: 'Dominion Road',
    food: [60, 90],
    contactFrom: 17,
    group:
      'Call for 17+. The $110 seven-course Feast menu applies to groups of 8+. Ask about vegetarian options in advance.',
    email: 'reservations@cazador.co.nz',
    phone: '09 620 8730',
  },
  {
    id: '12501',
    accountId: '381b3c5f-9942-409b-98d3-40c0821bf081',
    setMenu: { from: 8, prices: [95, 125] },
    name: 'The Wine Room',
    url: 'https://bookings.nowbookit.com/?accountid=381b3c5f-9942-409b-98d3-40c0821bf081&venueid=12501',
    provider: 'nowbookit',
    area: 'Freemans Bay',
    food: [60, 110],
    group:
      '$95 or $125 sharing menu for 8+. Call for 11+. Email for private dining. Private dining seats up to 20, with up to 30 seated for full venue hire.',
    phone: '09 302 1921',
    email: 'events@thewineroom.nz',
    contactFrom: 11,
    source: 'https://www.thewineroom.nz/pages/restaurant-menu',
  },
]

export const RESTAURANT_IDS = RESTAURANTS.map((r) => r.id)

export function foodBudget(r: Restaurant, people: number) {
  const set = r.setMenu
  const prices =
    set && people >= set.from
      ? set.through && people > set.through
        ? set.after
        : set.prices
      : undefined
  const [low, high] = prices ?? r.food
  const amount = (value: number) => '$' + value.toLocaleString('en-NZ')
  const cost = (n: number) => (low === high ? amount(low * n) : amount(low * n) + '–' + amount(high * n))
  return { low, high, perHead: cost(1), total: cost(people), fixed: Boolean(prices) }
}

export function priceTier({ low, high }: { low: number; high: number }) {
  const midpoint = (low + high) / 2
  return midpoint < 40 ? '$' : midpoint < 65 ? '$$' : midpoint < 90 ? '$$$' : '$$$$'
}

// These weekday rules use the venue's calendar date, independent of the viewer's timezone.
export function bookingAdvice(r: Restaurant, date: string, people: number) {
  const day = new Date(date).getUTCDay()
  if (r.id === '3687' && people > 12 && people < 16 && day !== 0) {
    return 'Call for more than 12 guests Monday–Saturday.'
  }
  if (r.id === '3687' && day === 0 && people <= 22) return
  if (r.contactFrom && people >= r.contactFrom) return r.group
}

export function dinnerWalkIn(r: Restaurant, date: string, people: number) {
  const day = new Date(date).getUTCDay()
  return day >= 4 && ((r.id === '9643' && people === 2) || (r.id === '7601' && people < 7))
}
