export const SITE = {
  name: 'RentaMusha',
  tagline: 'Harare rentals, direct.',
  city: 'Harare',
  founder: {
    name: 'Elvis Kwaramba',
    phone: '+263 772 527 284',
    whatsapp: '263772527284',
    email: 'elviskwaramba@gmail.com'
  },
  donation: {
    ecocashName: 'Elvis Kwaramba',
    ecocashNumber: '0772527284',
    bankName: 'Steward Bank',
    bankAccountName: 'Elvis Kwaramba',
    bankAccounts: [
      { currency: 'USD', number: '1037650621' },
      { currency: 'ZWG', number: '2002291589' }
    ],
    bankBranch: 'Harare',
    paynowUrl: '',
    kofiUrl: ''
  }
}

export const PROPERTY_TYPES = ['House', 'Cottage', 'Townhouse', 'Flat', 'Room', 'Duplex'] as const

export const HARARE_SUBURBS = [
  'Avondale',
  'Belvedere',
  'Borrowdale',
  'Budiriro',
  'Chisipite',
  'Cranborne',
  'Eastlea',
  'Glen View',
  'Greendale',
  'Hatfield',
  'Hillside',
  'Kuwadzana',
  'Marlborough',
  'Mbare',
  'Mount Pleasant',
  'Msasa',
  'Ruwa',
  'Warren Park',
  'Waterfalls'
] as const

// Approximate suburb centres. Exact pins stay private until a user signs in.
export const SUBURB_CENTRES: Record<string, { lat: number; lng: number }> = {
  Avondale: { lat: -17.8004, lng: 31.0378 },
  Belvedere: { lat: -17.8368, lng: 31.0018 },
  Borrowdale: { lat: -17.7559, lng: 31.0876 },
  Budiriro: { lat: -17.905, lng: 30.926 },
  Chisipite: { lat: -17.7861, lng: 31.0957 },
  Cranborne: { lat: -17.8332, lng: 31.0621 },
  Eastlea: { lat: -17.8231, lng: 31.0774 },
  'Glen View': { lat: -17.9058, lng: 30.9782 },
  Greendale: { lat: -17.8081, lng: 31.1352 },
  Hatfield: { lat: -17.8673, lng: 31.0971 },
  Hillside: { lat: -17.8419, lng: 31.0203 },
  Kuwadzana: { lat: -17.828, lng: 30.91 },
  Marlborough: { lat: -17.7482, lng: 30.9952 },
  Mbare: { lat: -17.8604, lng: 31.038 },
  'Mount Pleasant': { lat: -17.7662, lng: 31.0473 },
  Msasa: { lat: -17.844, lng: 31.135 },
  Ruwa: { lat: -17.8894, lng: 31.2448 },
  'Warren Park': { lat: -17.823, lng: 30.98 },
  Waterfalls: { lat: -17.8968, lng: 31.0431 }
}

export const SECURITY_OPTIONS = [
  'Walled',
  'Electric fence',
  'Alarm',
  '24-hour guard',
  'CCTV',
  'Remote gate',
  'Burglar bars',
  'Guard dog',
  'Gated complex'
]

export const AMENITY_OPTIONS = [
  'Borehole',
  'Solar power',
  'Solar geyser',
  'Garage',
  'Parking',
  'Garden',
  'Pool',
  'Staff quarters',
  'Fibre ready',
  'Fireplace',
  'Balcony',
  'Communal garden'
]

export const PHOTO_GUIDE = [
  'Street view and front of the house',
  'Lounge / sitting room',
  'Kitchen',
  'Main bedroom',
  'Bathroom / toilet',
  'Water tank, borehole or yard',
  'Security gate or fence',
  'Any damage or repairs needed'
]

export const REPORT_REASONS = [
  'Fake listing or stock photos',
  'Wrong price or already rented',
  'Landlord is not the owner',
  'Asked for money before viewing',
  'Abusive or suspicious behaviour',
  'Duplicate listing',
  'Other'
]

export const SAFETY_TIPS = [
  {
    title: 'View the home before paying',
    body: 'Never send a deposit before you have stood inside the house and met the owner or a registered agent.'
  },
  {
    title: 'Check who owns the property',
    body: 'Ask for the rates bill or title deed. If an agent is helping, ask for the written owner mandate.'
  },
  {
    title: 'Do not pay to reserve a house you have not seen',
    body: 'A common scam is a cheap listing with photos copied from another site and a request for EcoCash upfront.'
  },
  {
    title: 'Keep a receipt',
    body: 'Pay by bank transfer where possible, or ask for a signed receipt with the amount, date and property address.'
  },
  {
    title: 'Meet at the property, in daylight',
    body: 'Tell someone where you are going. Take a friend for the first viewing.'
  },
  {
    title: 'Report anything strange',
    body: 'Use the Report button on every listing. Reports help us remove bad actors quickly.'
  }
]
