import type { Day } from '../types';

/**
 * Sardinia, 17–25 July 2026.
 *
 * Day 1 lands in Olbia on the north coast; Day 8 ends at the south coast
 * near Cagliari, with a fly-out on 25 July not represented as its own day.
 *
 * Coordinates are hand-curated approximations suitable for camera framing,
 * not navigation. Replace with surveyed coordinates before shipping.
 */
export const TRIP: Day[] = [
  {
    number: 1,
    date: '2026-07-17',
    title: 'Arrival · Costa Smeralda',
    color: 'var(--day-1)',
    hotel: {
      name: 'Hotel Pitrizza',
      lat: 41.1346,
      lng: 9.5391,
      note: 'Granite cove hideaway above Liscia di Vacca.',
    },
    stops: [
      {
        name: 'Olbia Airport',
        lat: 40.8987,
        lng: 9.5176,
        type: 'site',
        note: 'Land OLB, pick up the car, head north along the SS125.',
      },
      {
        name: 'Porto Cervo Marina',
        lat: 41.1346,
        lng: 9.5391,
        type: 'city',
        note: 'Aperitivo at the marina, dusk light on the white yachts.',
      },
      {
        name: 'Hotel Pitrizza',
        lat: 41.1346,
        lng: 9.5391,
        type: 'hotel',
        note: 'Check-in, swim, early dinner on the terrace.',
      },
    ],
  },
  {
    number: 2,
    date: '2026-07-18',
    title: 'Smeralda Beaches',
    color: 'var(--day-2)',
    hotel: {
      name: 'Hotel Pitrizza',
      lat: 41.1346,
      lng: 9.5391,
    },
    stops: [
      {
        name: 'Spiaggia del Principe',
        lat: 41.1175,
        lng: 9.5375,
        type: 'beach',
        note: 'Pale sand, juniper above. Arrive before 10:00 for parking.',
      },
      {
        name: 'Capriccioli',
        lat: 41.1056,
        lng: 9.5447,
        type: 'beach',
        note: 'Twin coves on either side of the road, granite islets offshore.',
      },
      {
        name: 'Cala di Volpe',
        lat: 41.0961,
        lng: 9.5631,
        type: 'food',
        note: 'Late lunch at the Cala di Volpe pizzeria, not the hotel.',
      },
    ],
  },
  {
    number: 3,
    date: '2026-07-19',
    title: 'South to Cala Gonone',
    color: 'var(--day-3)',
    hotel: {
      name: 'Hotel Costa Dorada',
      lat: 40.2806,
      lng: 9.6322,
      note: 'Pastel hotel on the Cala Gonone promenade.',
    },
    stops: [
      {
        name: 'Tavolara Viewpoint',
        lat: 40.9056,
        lng: 9.705,
        type: 'view',
        note: 'Pull off the SS125 north of San Teodoro for the Tavolara skyline.',
      },
      {
        name: 'Su Gologone Spring',
        lat: 40.275,
        lng: 9.5044,
        type: 'site',
        note: 'Karst spring, the deepest in Italy. Cool stop on the drive.',
      },
      {
        name: 'Cala Gonone Harbour',
        lat: 40.2806,
        lng: 9.6322,
        type: 'city',
        note: 'Evening passeggiata, gelato at Bar Roma.',
      },
    ],
  },
  {
    number: 4,
    date: '2026-07-20',
    title: 'Cala Luna by Boat',
    color: 'var(--day-4)',
    hotel: {
      name: 'Hotel Costa Dorada',
      lat: 40.2806,
      lng: 9.6322,
    },
    stops: [
      {
        name: 'Cala Gonone Pier',
        lat: 40.2789,
        lng: 9.6336,
        type: 'site',
        note: '09:00 boat to Cala Luna, return 17:00.',
      },
      {
        name: 'Cala Luna',
        lat: 40.24,
        lng: 9.6322,
        type: 'beach',
        note: 'Crescent of white pebbles under limestone caves. Bring snorkel.',
      },
      {
        name: 'Grotta del Bue Marino',
        lat: 40.2603,
        lng: 9.6308,
        type: 'site',
        note: 'Optional guided cave tour on the boat back.',
      },
    ],
  },
  {
    number: 5,
    date: '2026-07-21',
    title: 'Barbagia Highlands',
    color: 'var(--day-5)',
    hotel: {
      name: 'Su Gologone Experience',
      lat: 40.275,
      lng: 9.5044,
      note: 'Whitewashed agriturismo, Nivola sculptures in the courtyard.',
    },
    stops: [
      {
        name: 'Orgosolo Murals',
        lat: 40.1864,
        lng: 9.3567,
        type: 'site',
        note: 'Political murals from the 1970s splashed across the village.',
      },
      {
        name: 'Mamoiada',
        lat: 40.2167,
        lng: 9.2833,
        type: 'site',
        note: 'Mask museum — the Mamuthones costumes.',
      },
      {
        name: 'Su Gologone Experience',
        lat: 40.275,
        lng: 9.5044,
        type: 'hotel',
        note: 'Long dinner, Cannonau on the terrace.',
      },
    ],
  },
  {
    number: 6,
    date: '2026-07-22',
    title: 'East Coast Drive',
    color: 'var(--day-6)',
    hotel: {
      name: 'Stella Maris Villasimius',
      lat: 39.1392,
      lng: 9.5163,
      note: 'Pine-shaded resort above Campulongu beach.',
    },
    stops: [
      {
        name: "Capo d'Orso",
        lat: 41.1928,
        lng: 9.4083,
        type: 'view',
        note: 'Wind-sculpted bear-shaped rock — quick photo stop.',
      },
      {
        name: 'Spiaggia di Costa Rei',
        lat: 39.2625,
        lng: 9.5739,
        type: 'beach',
        note: 'Eight kilometres of pale sand. Lunch at one of the kiosks.',
      },
      {
        name: 'Villasimius',
        lat: 39.1392,
        lng: 9.5163,
        type: 'city',
        note: 'Check-in, swim, sunset cocktails at the marina.',
      },
    ],
  },
  {
    number: 7,
    date: '2026-07-23',
    title: 'Cagliari',
    color: 'var(--day-7)',
    hotel: {
      name: 'Hotel Miramare Cagliari',
      lat: 39.2128,
      lng: 9.1147,
      note: 'On Via Roma, balconies over the port.',
    },
    stops: [
      {
        name: 'Castello Quarter',
        lat: 39.2196,
        lng: 9.113,
        type: 'city',
        note: 'Walk the ramparts at Bastione Saint Remy, lunch at Su Cumbidu.',
      },
      {
        name: 'Mercato di San Benedetto',
        lat: 39.2208,
        lng: 9.1192,
        type: 'food',
        note: 'Largest covered market in Italy. Bottarga, fregula, pecorino.',
      },
      {
        name: 'Poetto Beach',
        lat: 39.2055,
        lng: 9.1736,
        type: 'beach',
        note: 'City beach, late swim, aperitivo at one of the chioschi.',
      },
    ],
  },
  {
    number: 8,
    date: '2026-07-24',
    title: 'Chia & Capo Spartivento',
    color: 'var(--day-8)',
    hotel: {
      name: 'Hotel Miramare Cagliari',
      lat: 39.2128,
      lng: 9.1147,
      note: 'Last night before the morning flight.',
    },
    stops: [
      {
        name: 'Spiaggia di Chia',
        lat: 38.8861,
        lng: 8.8717,
        type: 'beach',
        note: 'Dunes, flamingos in the lagoon behind the beach.',
      },
      {
        name: 'Capo Spartivento Lighthouse',
        lat: 38.8758,
        lng: 8.8472,
        type: 'view',
        note: 'Granite headland, the southernmost point of the island.',
      },
      {
        name: 'Su Giudeu',
        lat: 38.8819,
        lng: 8.8889,
        type: 'beach',
        note: 'Closing swim. Sandwich from the kiosk, then drive back to Cagliari.',
      },
    ],
  },
];
