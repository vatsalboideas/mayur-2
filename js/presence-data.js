/**
 * Global Presence map markers (classic script: globals PRESENCE_*) and site addresses.
 * x / y are percentages of the map image (origin top-left).
 * Each marker is placed from the place's real latitude / longitude through the projection
 * fitted to the map artwork (media/global-presence/map.svg), so pins sit on the right country.
 *
 * Locations follow the Mayur global-presence map: Our Customers, Branch Offices and Warehouses.
 * type: 'client' = customers only; 'hub' = branch office / warehouse (and customers).
 */

const PRESENCE_TYPES = {
  client: { label: 'Our Customers', color: '#84000C' },
  hub: { label: 'Branch Office / Warehouse', color: '#B8875A' },
};

const PRESENCE_LOCATIONS = [
  { id: 'detroit', countryId: 'usa', name: 'Detroit', country: 'United States', type: 'hub', x: 23.4, y: 42.3, primary: true },
  { id: 'memphis', countryId: 'usa', name: 'Memphis', country: 'United States', type: 'client', x: 20.9, y: 47.0, primary: true },
  { id: 'olive-branch', countryId: 'usa', name: 'Olive Branch', country: 'United States', type: 'hub', x: 21.8, y: 47.3, primary: true },
  { id: 'belleville', countryId: 'usa', name: 'Belleville', country: 'United States', type: 'client', x: 21.5, y: 44.9, primary: true },
  { id: 'mexico', countryId: 'mexico', name: 'Mexico', country: 'Mexico', type: 'hub', x: 18.4, y: 53.2, primary: true },
  { id: 'puerto-rico', countryId: 'puerto-rico', name: 'Puerto Rico', country: 'Puerto Rico', type: 'client', x: 28.1, y: 57.4, primary: true },
  { id: 'united-kingdom', countryId: 'united-kingdom', name: 'United Kingdom', country: 'United Kingdom', type: 'client', x: 46.6, y: 35.7, primary: true },
  { id: 'belgium', countryId: 'belgium', name: 'Belgium', country: 'Belgium', type: 'client', x: 47.8, y: 36.2, primary: true },
  { id: 'holland', countryId: 'holland', name: 'Holland', country: 'Holland', type: 'client', x: 48, y: 35.1, primary: true },
  { id: 'lithuania', countryId: 'lithuania', name: 'Lithuania', country: 'Lithuania', type: 'hub', x: 53.7, y: 33.3, primary: true },
  { id: 'poland', countryId: 'poland', name: 'Poland', country: 'Poland', type: 'client', x: 52.5, y: 35.2, primary: true },
  { id: 'russia', countryId: 'russia', name: 'Russia', country: 'Russia', type: 'client', x: 57.1, y: 32.4, primary: true },
  { id: 'greece', countryId: 'greece', name: 'Greece', country: 'Greece', type: 'client', x: 53.2, y: 45.6, primary: true },
  { id: 'jordan', countryId: 'jordan', name: 'Jordan', country: 'Jordan', type: 'client', x: 56.6, y: 49.2, primary: true },
  { id: 'saudi-arabia', countryId: 'saudi-arabia', name: 'Saudi Arabia', country: 'Saudi Arabia', type: 'client', x: 59.7, y: 53.6, primary: true },
  { id: 'qatar', countryId: 'qatar', name: 'Qatar', country: 'Qatar', type: 'client', x: 60.9, y: 53.8, primary: true },
  { id: 'uae', countryId: 'uae', name: 'U.A.E.', country: 'United Arab Emirates', type: 'client', x: 62.1, y: 53.3, primary: true },
  { id: 'kenya', countryId: 'kenya', name: 'Kenya', country: 'Kenya', type: 'client', x: 56.9, y: 68.8, primary: true },
  { id: 'tanzania', countryId: 'tanzania', name: 'Tanzania', country: 'Tanzania', type: 'client', x: 57.6, y: 71.9, primary: true },
  { id: 'south-africa', countryId: 'south-africa', name: 'South Africa', country: 'South Africa', type: 'hub', x: 54.4, y: 83.3, primary: true },
  { id: 'india', countryId: 'india', name: 'India', country: 'India', type: 'hub', x: 67.8, y: 52.3, primary: true },
  { id: 'nepal', countryId: 'nepal', name: 'Nepal', country: 'Nepal', type: 'client', x: 70.5, y: 51.8, primary: true },
  { id: 'bangladesh', countryId: 'bangladesh', name: 'Bangladesh', country: 'Bangladesh', type: 'client', x: 71.9, y: 54.2, primary: true },
  { id: 'myanmar', countryId: 'myanmar', name: 'Myanmar', country: 'Myanmar', type: 'client', x: 73.5, y: 58.3, primary: true },
  { id: 'thailand', countryId: 'thailand', name: 'Thailand', country: 'Thailand', type: 'client', x: 74.7, y: 60.1, primary: true },
  { id: 'sri-lanka', countryId: 'sri-lanka', name: 'Sri Lanka', country: 'Sri Lanka', type: 'client', x: 68.9, y: 64.1, primary: true },
  { id: 'malaysia', countryId: 'malaysia', name: 'Malaysia', country: 'Malaysia', type: 'client', x: 75, y: 66, primary: true },
  { id: 'china', countryId: 'china', name: 'China', country: 'China', type: 'client', x: 79.1, y: 44, primary: true },
  { id: 'australia', countryId: 'australia', name: 'Australia', country: 'Australia', type: 'client', x: 87.4, y: 86.9, primary: true },
  { id: 'new-zealand', countryId: 'new-zealand', name: 'New Zealand', country: 'New Zealand', type: 'client', x: 94.8, y: 88.9, primary: true },
];

const PRESENCE_ADDRESSES = {
  india: [
    {
      label: 'Factory & Registered Office',
      title: 'Unit 1, Jaitpura',
      lines: [
        'Mayur Uniquoters Limited',
        'Village Jaitpura, Jaipur–Sikar Road',
        'Jaipur 303704, Rajasthan, India',
      ],
      phones: ['+91-1423-224001'],
      faxes: ['+91-1423-224420'],
      emails: ['info@mayur.biz'],
    },
    {
      label: 'Correspondence',
      title: 'Jaipur Office',
      lines: [
        'Mayur Uniquoters Limited',
        '28, 4th Floor, Lakshmi Complex',
        'M.I. Road, Jaipur 302001',
        'Rajasthan, India',
      ],
      phones: ['+91-141-2361132'],
      faxes: ['+91-141-2365423'],
      emails: ['info@mayur.biz'],
    },
    {
      label: 'Manufacturing',
      title: 'Unit 2, Dhodsar',
      lines: [
        'Mayur Uniquoters Limited',
        'Village Dhodsar, Khasra No. 690/2, 691/2 & 693',
        'Khajroli Link Road, Near Ratan Devi College',
        'Jaipur–Sikar Highway, Jaipur 303712',
        'Rajasthan, India',
      ],
    },
    {
      label: 'Manufacturing',
      title: 'Unit 3, Banmore',
      lines: [
        'Mayur Uniquoters Limited',
        'Plot No. S-1 to S-30 and M-8 to M-13',
        'Sitapur Industrial Area, Phase-1',
        'Village Dhanela, Banmore, Morena 476444',
        'Madhya Pradesh, India',
      ],
    },
    {
      label: 'Office',
      title: 'Bangalore',
      lines: [
        'Mayur Uniquoters Limited',
        '204, Second Floor, I-N Block',
        'Opp. Vidya Vardhak Sangha, Rajaji Nagar',
        'Bangalore 560010, India',
      ],
      phones: ['+91-80-32955073', '+91-80-41711881'],
    },
    {
      label: 'Office',
      title: 'Delhi',
      lines: [
        'Mayur Uniquoters Limited',
        '4382, B-Block, Pocket No. 5 & 6',
        'Vasant Kunj, New Delhi 110070',
        'India',
      ],
      phones: ['+91-11-45082516'],
    },
  ],
  usa: [
    {
      label: 'Office',
      title: 'Dallas',
      lines: [
        'Mayur Uniquoters Corp.',
        '1999, Bryan Street, Suite 900',
        'Dallas, TX 75201-3140',
        'USA',
      ],
    },
    {
      label: 'Office',
      title: 'Futura Textiles',
      lines: ['Futura Textiles', '8709 Caroma Street', 'Olive Branch, MS 38654', 'USA'],
      phones: ['+1-877-426-8177'],
      emails: ['office@futuratextiles.com'],
      websites: [{ href: 'https://www.futuratextiles.com', label: 'futuratextiles.com' }],
    },
  ],
  mexico: [
    {
      label: 'Logistics, Sales, Warehousing',
      title: 'Arteaga',
      lines: [
        'Mayur Uniquoters Corp.',
        'C/o Vitti Logistics S de RL de CV',
        'Boulevard Campestre 302, Parque Industrial Server',
        'Arteaga, Coahuila, CP 25354',
        'Mexico',
      ],
    },
    {
      label: 'Logistics, Sales, Warehousing',
      title: 'Saltillo',
      lines: [
        'Mayur Uniquoters Corp.',
        'Vitti Logistics S de RL de CV / ZAI Logistics',
        'Carretera Saltillo–Monterrey KM 5.5, No. 7290',
        'Los Rodríguez, Saltillo, Coahuila',
        'México, CP 25200',
      ],
    },
  ],
  'south-africa': [
    {
      label: 'Logistics, Sales, Warehousing',
      title: 'Durban',
      lines: [
        'Mayur Uniquoters SA (Pty) Ltd.',
        'C/O Feltex Foam, 291 Paisley Road',
        'Jacobs, Durban, KwaZulu-Natal 4026',
        'South Africa',
      ],
    },
    {
      label: 'Office',
      title: 'Johannesburg',
      lines: ['P.O. Box 52310', 'Saxonwold, Johannesburg', 'Gauteng 2132', 'South Africa'],
    },
  ],
};
