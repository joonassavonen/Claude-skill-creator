import type { Day } from '../types';

/**
 * Sardinia, 17–25 July 2026 · 3 travellers.
 *
 * Day 1 lands at Cagliari Elmas on Saturday 18 July; Day 8 is the
 * departure from the same airport on Saturday 25 July. The 17 July
 * is travel-day to Sardinia (out of scope for the on-island map).
 *
 * Coordinates are hand-curated approximations suitable for camera
 * framing, not navigation. Replace with surveyed coordinates before
 * shipping a real trip.
 */
export const TRIP: Day[] = [
  {
    number: 1,
    date: '2026-07-18',
    title: 'Arrival · Cagliari',
    color: '#c0623d',
    hotel: {
      name: 'Hotel Birkin Marina',
      lat: 39.2129,
      lng: 9.1145,
      note: 'Boutique stay on Via Roma, balconies over the marina.',
    },
    stops: [
      {
        name: 'Cagliari Elmas Airport',
        lat: 39.2515,
        lng: 9.0543,
        type: 'airport',
        note: 'Land ~13:15, pick up the rental car, head into the city.',
      },
      {
        name: 'Castello & Cathedral',
        lat: 39.2195,
        lng: 9.1145,
        type: 'site',
        note: 'Walk the limestone ramparts, Cattedrale di Santa Maria, evening passeggiata.',
      },
      {
        name: "Torre dell'Elefante",
        lat: 39.2186,
        lng: 9.1133,
        type: 'view',
        note: 'Climb the 14th-c. Pisan watchtower for the rooftop view.',
      },
      {
        name: 'Roman Amphitheatre',
        lat: 39.2228,
        lng: 9.1086,
        type: 'site',
        note: 'Cut into the hillside; quick stop before sunset.',
      },
      {
        name: 'Tuvixeddu Necropolis',
        lat: 39.2225,
        lng: 9.0937,
        type: 'site',
        note: 'Punic burial chambers in an olive-shaded park.',
      },
    ],
  },
  {
    number: 2,
    date: '2026-07-19',
    title: 'East coast · Cala Gonone',
    color: '#d98b4f',
    hotel: {
      name: 'Parco Blu Club Resort',
      lat: 40.276,
      lng: 9.626,
      note: 'First of two nights at Cala Gonone.',
    },
    stops: [
      {
        name: 'Molentargius Flamingos',
        lat: 39.2283,
        lng: 9.1633,
        type: 'view',
        note: 'Salt-pan park east of Cagliari, pink flamingos at first light.',
      },
      {
        name: 'Punta Molentis Beach',
        lat: 39.1142,
        lng: 9.5747,
        type: 'beach',
        reservation: true,
        note: 'Reserved entry — turquoise cove between two granite headlands.',
      },
      {
        name: 'Villasimius (lunch)',
        lat: 39.1392,
        lng: 9.5163,
        type: 'food',
        note: 'Lunch in town before the long drive north.',
      },
      {
        name: 'Drive to Cala Gonone',
        lat: 40.2806,
        lng: 9.6322,
        type: 'city',
        note: '~2 h 45 min along the SS125, arrive late afternoon.',
      },
    ],
  },
  {
    number: 3,
    date: '2026-07-20',
    title: 'Golfo di Orosei by Boat',
    color: '#1d4d6b',
    hotel: {
      name: 'Parco Blu Club Resort',
      lat: 40.276,
      lng: 9.626,
      note: 'Second night at Cala Gonone.',
    },
    stops: [
      {
        name: 'Cala Gonone Pier',
        lat: 40.2789,
        lng: 9.6336,
        type: 'boat',
        note: 'Boat departs 08:30 or 10:30 — three calette in one day.',
      },
      {
        name: 'Cala Mariolu',
        lat: 40.15,
        lng: 9.642,
        type: 'beach',
        note: 'White pebbles, the clearest water on the gulf.',
      },
      {
        name: 'Cala Goloritzé',
        lat: 40.1098,
        lng: 9.6864,
        type: 'beach',
        note: 'Limestone needle and arch — protected, swim only.',
      },
      {
        name: 'Cala Luna',
        lat: 40.24,
        lng: 9.6322,
        type: 'beach',
        note: 'Crescent of pale shingle under limestone caves.',
      },
    ],
  },
  {
    number: 4,
    date: '2026-07-21',
    title: 'North to Palau',
    color: '#b56b8c',
    hotel: {
      name: 'La Vecchia Fonte Boutique Hotel',
      lat: 41.178,
      lng: 9.38,
      note: 'First of two nights in Palau.',
    },
    stops: [
      {
        name: 'Cala Gonone → Olbia',
        lat: 40.9236,
        lng: 9.4969,
        type: 'city',
        note: '1 h 31 min along the SS125. Park near the old town for lunch.',
      },
      {
        name: 'Lunch in Olbia',
        lat: 40.923,
        lng: 9.498,
        type: 'food',
        note: 'Seafood on Corso Umberto. Pace yourself before the catamaran day.',
      },
      {
        name: 'Olbia → Palau',
        lat: 41.1789,
        lng: 9.3819,
        type: 'city',
        note: '47 min along the coast road to Palau.',
      },
    ],
  },
  {
    number: 5,
    date: '2026-07-22',
    title: 'La Maddalena Catamaran',
    color: '#3a6b86',
    hotel: {
      name: 'La Vecchia Fonte Boutique Hotel',
      lat: 41.178,
      lng: 9.38,
      note: 'Second night in Palau.',
    },
    stops: [
      {
        name: 'Palau Harbour',
        lat: 41.1796,
        lng: 9.3825,
        type: 'boat',
        note: 'Catamaran boarding — full-day archipelago cruise.',
      },
      {
        name: 'La Maddalena',
        lat: 41.2153,
        lng: 9.4083,
        type: 'city',
        note: 'Granite-bound main island, pastel old town.',
      },
      {
        name: 'Spiaggia Rosa (Budelli)',
        lat: 41.2722,
        lng: 9.3528,
        type: 'beach',
        note: 'Pink-sand beach, viewed from the boat (no landing allowed).',
      },
      {
        name: 'Spargi · Cala Corsara',
        lat: 41.235,
        lng: 9.3408,
        type: 'beach',
        note: 'Swim stop; smooth granite, sheltered cove.',
      },
    ],
  },
  {
    number: 6,
    date: '2026-07-23',
    title: 'West to Alghero',
    color: '#5a8a7d',
    hotel: {
      name: 'Hotel Catalunya',
      lat: 40.5614,
      lng: 8.3206,
      note: 'Tall hotel on the seafront; rooftop bar with the bastions view.',
    },
    stops: [
      {
        name: 'La Pelosa Beach (Stintino)',
        lat: 40.9583,
        lng: 8.2306,
        type: 'beach',
        reservation: true,
        note: 'Reserved entry — Caribbean-blue shallows under the Aragonese tower.',
      },
      {
        name: 'Alghero Old Town',
        lat: 40.5589,
        lng: 8.3119,
        type: 'city',
        note: "Catalan-Sardinian quarter, evening on the bastions.",
      },
      {
        name: 'Port Promenade',
        lat: 40.5618,
        lng: 8.3158,
        type: 'view',
        note: 'Lungomare Dante at sunset, pastel facades over the marina.',
      },
    ],
  },
  {
    number: 7,
    date: '2026-07-24',
    title: 'Chia · Return to Cagliari',
    color: '#c5995a',
    hotel: {
      name: 'Birkin Porto 1870',
      lat: 39.2125,
      lng: 9.1146,
      note: 'Last night before the morning flight.',
    },
    stops: [
      {
        name: 'Drive south to Chia',
        lat: 38.8861,
        lng: 8.8717,
        type: 'city',
        note: 'Long transfer day; coffee stop in Oristano if you need a break.',
      },
      {
        name: 'Su Giudeu Beach',
        lat: 38.8819,
        lng: 8.8889,
        type: 'beach',
        note: 'Crescent bay, dunes behind, juniper-stabilised. The closing swim.',
      },
      {
        name: 'Chia Dunes',
        lat: 38.8844,
        lng: 8.875,
        type: 'view',
        note: 'Walk over the sand dunes between the beach and the road.',
      },
      {
        name: 'Return to Cagliari',
        lat: 39.2129,
        lng: 9.1145,
        type: 'city',
        note: 'Back to the marina for dinner; pack for tomorrow.',
      },
    ],
  },
  {
    number: 8,
    date: '2026-07-25',
    title: 'Departure',
    color: '#8a4a2d',
    hotel: null,
    stops: [
      {
        name: 'Car Return · Cagliari Elmas',
        lat: 39.2515,
        lng: 9.0543,
        type: 'airport',
        note: 'Drop the rental, check in, fly home.',
      },
    ],
  },
];
