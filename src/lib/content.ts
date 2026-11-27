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

// Harare suburbs. Outlying towns are intentionally left out.
export const HARARE_SUBURBS = [
  'Borrowdale',
  'Borrowdale Brooke',
  'Helensvale',
  'Hogerty Hill',
  'Pomona',
  'Quinnington',
  'Mount Pleasant',
  'Groom Bridge',
  'Groombridge',
  'Northwood',
  'Avondale',
  'Avondale West',
  'Strathaven',
  'Alexandra Park',
  'Gunhill',
  'Vainona',
  'Highlands',
  'Chisipite',
  'Glen Lorne',
  'Mandara',
  'Umwinsidale',
  'Greendale',
  'Athlone',
  'Lewisam',
  'Rhodesville',
  'Mabelreign',
  'Meyrick Park',
  'Ashdown Park',
  'Greencroft',
  'Marlborough',
  'Avonlea',
  'Bluffhill',
  'Bluff Hill',
  'Westgate',
  'Emerald Hill',
  'Tynwald',
  'Belvedere',
  'Milton Park',
  'Westlea',
  'Kambuzuma',
  'Warren Park',
  'Kuwadzana',
  'Dzivarasekwa',
  'Mufakose',
  'Marimba Park',
  'The Avenues',
  'Belgravia',
  'Causeway',
  'Greenwood Park',
  'Harare CBD',
  'Eastlea',
  'Hillside',
  'Upper Hillside',
  'Braeside',
  'Cranborne',
  'Arcadia',
  'Chadcombe',
  'Hatfield',
  'Mabvuku',
  'Tafara',
  'New Tafara',
  'Msasa',
  'Manresa',
  'Waterfalls',
  'Parktown',
  'Houghton Park',
  'Highfield',
  'Glen View',
  'Glen Norah',
  'Budiriro',
  'Mbare',
  'Rugare',
  'Sunningdale'
] as const

// Approximate suburb centres. Exact street addresses stay private until a user signs in.
export const SUBURB_CENTRES: Record<string, { lat: number; lng: number }> = {
  'Borrowdale': { lat: -17.7559, lng: 31.0876 },
  'Borrowdale Brooke': { lat: -17.7450, lng: 31.0970 },
  'Helensvale': { lat: -17.7450, lng: 31.1080 },
  'Hogerty Hill': { lat: -17.7600, lng: 31.0950 },
  'Pomona': { lat: -17.7650, lng: 31.1450 },
  'Quinnington': { lat: -17.7600, lng: 31.0700 },
  'Mount Pleasant': { lat: -17.7662, lng: 31.0473 },
  'Groom Bridge': { lat: -17.8260, lng: 30.9980 },
  'Groombridge': { lat: -17.8260, lng: 30.9980 },
  'Northwood': { lat: -17.7750, lng: 31.0650 },
  'Avondale': { lat: -17.8004, lng: 31.0378 },
  'Avondale West': { lat: -17.8020, lng: 31.0250 },
  'Strathaven': { lat: -17.7480, lng: 31.0210 },
  'Alexandra Park': { lat: -17.7970, lng: 31.0470 },
  'Gunhill': { lat: -17.7940, lng: 30.9960 },
  'Vainona': { lat: -17.7710, lng: 31.0610 },
  'Highlands': { lat: -17.8060, lng: 31.0510 },
  'Chisipite': { lat: -17.7861, lng: 31.0957 },
  'Glen Lorne': { lat: -17.7700, lng: 31.1550 },
  'Mandara': { lat: -17.7700, lng: 31.1000 },
  'Umwinsidale': { lat: -17.7550, lng: 31.1450 },
  'Greendale': { lat: -17.8081, lng: 31.1352 },
  'Athlone': { lat: -17.8350, lng: 31.0400 },
  'Lewisam': { lat: -17.8000, lng: 31.1250 },
  'Rhodesville': { lat: -17.8120, lng: 31.1300 },
  'Mabelreign': { lat: -17.8280, lng: 30.9850 },
  'Meyrick Park': { lat: -17.8060, lng: 31.0280 },
  'Ashdown Park': { lat: -17.7900, lng: 30.9970 },
  'Greencroft': { lat: -17.8000, lng: 31.0050 },
  'Marlborough': { lat: -17.7482, lng: 30.9952 },
  'Avonlea': { lat: -17.7450, lng: 31.0000 },
  'Bluffhill': { lat: -17.7980, lng: 30.9970 },
  'Bluff Hill': { lat: -17.7980, lng: 30.9970 },
  'Westgate': { lat: -17.8200, lng: 30.9720 },
  'Emerald Hill': { lat: -17.8100, lng: 30.9950 },
  'Tynwald': { lat: -17.8320, lng: 30.9610 },
  'Belvedere': { lat: -17.8368, lng: 31.0018 },
  'Milton Park': { lat: -17.8260, lng: 31.0400 },
  'Westlea': { lat: -17.8100, lng: 30.9700 },
  'Kambuzuma': { lat: -17.8680, lng: 31.0190 },
  'Warren Park': { lat: -17.8230, lng: 30.9800 },
  'Kuwadzana': { lat: -17.8280, lng: 30.9100 },
  'Dzivarasekwa': { lat: -17.8950, lng: 30.9350 },
  'Mufakose': { lat: -17.8750, lng: 31.0220 },
  'Marimba Park': { lat: -17.8700, lng: 31.0150 },
  'The Avenues': { lat: -17.8250, lng: 31.0350 },
  'Belgravia': { lat: -17.8220, lng: 31.0450 },
  'Causeway': { lat: -17.8210, lng: 31.0430 },
  'Greenwood Park': { lat: -17.8450, lng: 31.0550 },
  'Harare CBD': { lat: -17.8252, lng: 31.0335 },
  'Eastlea': { lat: -17.8231, lng: 31.0774 },
  'Hillside': { lat: -17.8419, lng: 31.0203 },
  'Upper Hillside': { lat: -17.8380, lng: 31.0220 },
  'Braeside': { lat: -17.8430, lng: 31.0300 },
  'Cranborne': { lat: -17.8332, lng: 31.0621 },
  'Arcadia': { lat: -17.8200, lng: 31.0600 },
  'Chadcombe': { lat: -17.8160, lng: 30.9950 },
  'Hatfield': { lat: -17.8673, lng: 31.0971 },
  'Mabvuku': { lat: -17.8520, lng: 31.1820 },
  'Tafara': { lat: -17.8650, lng: 31.1800 },
  'New Tafara': { lat: -17.8620, lng: 31.1850 },
  'Msasa': { lat: -17.8440, lng: 31.1350 },
  'Manresa': { lat: -17.8500, lng: 31.1300 },
  'Waterfalls': { lat: -17.8968, lng: 31.0431 },
  'Parktown': { lat: -17.8920, lng: 31.0480 },
  'Houghton Park': { lat: -17.8900, lng: 31.0550 },
  'Highfield': { lat: -17.8600, lng: 31.0520 },
  'Glen View': { lat: -17.9058, lng: 30.9782 },
  'Glen Norah': { lat: -17.9000, lng: 31.0500 },
  'Budiriro': { lat: -17.9050, lng: 30.9260 },
  'Mbare': { lat: -17.8604, lng: 31.0380 },
  'Rugare': { lat: -17.8800, lng: 31.0820 },
  'Sunningdale': { lat: -17.8800, lng: 31.1050 },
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
