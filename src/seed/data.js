const img = (name) => `/images/${name}.jpg`;

export const agency = {
  name: 'TravelMate', tagline: 'Tours across Bangladesh and beyond', phone: '01700000000', whatsapp: '01700000000', email: 'hello@travelmate.test',
  address: 'Demo address, Dhanmondi, Dhaka 1205', licenseNo: 'DEMO-0000', bankDetails: 'Demo Bank, Dhanmondi Branch\nAccount: TravelMate, 000000000000',
  bkashNumber: '01700000000', nagadNumber: '01700000000',
};
export const settings = {
  key: 'site', heroTitle: 'See more of Bangladesh. Then keep going.',
  heroSubtitle: 'Small-group tours from Cox’s Bazar to the Maldives, with transport, stay and a guide included in one clear price.',
  aboutText: 'TravelMate plans small-group tours for families, friends and first-time travellers. We book the bus, the boat and the bed, and a guide travels with every group.\n\nEvery package lists what is included, what is not, and how many seats are left. You can reserve with an advance and pay the rest before you travel.',
  advancePercent: 30, enabledPaymentMethods: ['cash', 'bank', 'bkash', 'nagad', 'online'],
  cancellationPolicy: 'Cancel 15 or more days before travel for a full refund of your advance. Cancel 7 to 14 days before for half. Later cancellations are not refunded.',
  faqs: [
    { question: 'How do I confirm my booking?', answer: 'Send a booking request, then pay the advance by bKash, Nagad, bank transfer or cash. We confirm once we have checked your payment.' },
    { question: 'Can I pay in parts?', answer: 'Yes. Pay the advance first, then clear the balance in as many parts as you like before your travel date.' },
    { question: 'Do children pay the full price?', answer: 'Each package has its own child price, shown next to the adult price on the package page.' },
    { question: 'What documents do I need?', answer: 'Tours inside Bangladesh usually need an NID copy. International tours need a passport valid for at least six months. The package page lists what to upload.' },
    { question: 'What if I need to cancel?', answer: 'Contact us with your booking code. Refunds depend on how far away your travel date is, as described in our cancellation policy.' },
  ],
};
export const destinations = [
  { name: 'Cox’s Bazar', country: 'Bangladesh', image: img('coxs-bazar'), popular: true, summary: 'A very long sandy beach, moon boats and fresh seafood.' },
  { name: 'Sylhet', country: 'Bangladesh', image: img('ratargul-boat'), popular: true, summary: 'Tea gardens, clear rivers and the Ratargul swamp forest.' },
  { name: 'Sundarbans', country: 'Bangladesh', image: img('sundarbans'), popular: true, summary: 'Mangrove rivers, wildlife and nights on the water.' },
  { name: 'Bandarban', country: 'Bangladesh', image: img('bandarban'), popular: true, summary: 'Green hills, winding roads and wide river valleys.' },
  { name: 'Nepal', country: 'Nepal', image: img('nepal'), popular: true, summary: 'Himalayan views, old temples and mountain towns.' },
  { name: 'Maldives', country: 'Maldives', image: img('maldives'), popular: true, summary: 'Clear lagoons and overwater stays.' },
  { name: 'Thailand', country: 'Thailand', image: img('thailand'), popular: false, summary: 'Limestone islands, markets and long-tail boats.' },
  { name: 'Bali', country: 'Indonesia', image: img('bali'), popular: false, summary: 'Lake temples, rice terraces and beaches.' },
];

const day = (title, details) => ({ title, details });
const NID = ['NID or birth certificate'];
const PASSPORT = ['Passport information page', 'Passport-size photo'];
const LOCAL = { includes: ['Air-conditioned return bus from Dhaka', 'Hotel on twin sharing', 'Breakfast and dinner', 'Local transport', 'Tour guide'], excludes: ['Personal expenses', 'Lunch unless mentioned', 'Travel insurance'], requiredDocuments: NID };
const ABROAD = { includes: ['Return air ticket from Dhaka', 'Hotel on twin sharing', 'Daily breakfast', 'Airport transfers', 'Listed sightseeing'], excludes: ['Visa fee where applicable', 'Lunch and dinner', 'Personal expenses', 'Travel insurance'], requiredDocuments: PASSPORT };

// place = destination index, dates = [days from today, seats]
export const packages = [
  { ...LOCAL, title: 'Cox’s Bazar Beach Weekend', place: 0, category: 'beach', days: 3, nights: 2, price: 8500, childPrice: 5500, regularPrice: 9800, featured: true, images: [img('coxs-bazar'), img('beach')], summary: 'Two nights by the sea with Himchari, Inani and Marine Drive.', description: 'An easy long weekend by the Bay of Bengal. Travel overnight from Dhaka, stay close to the beach and spend a full day along Marine Drive with stops at Himchari and Inani.', dates: [[12, 30], [26, 30], [47, 36]], itinerary: [day('Arrive and settle in', 'Reach Cox’s Bazar in the morning, check in and rest. Sunset walk on Laboni beach.'), day('Marine Drive', 'Open jeep along Marine Drive with stops at Himchari and Inani beach. Seafood dinner.'), day('Free morning and return', 'Shop at Burmese Market, then take the evening bus to Dhaka.')] },
  { ...LOCAL, title: 'Sylhet Tea Gardens and Ratargul', place: 1, category: 'nature', days: 3, nights: 2, price: 7800, childPrice: 5000, featured: true, images: [img('ratargul-boat'), img('sylhet-tea'), img('ratargul')], summary: 'Boat through the swamp forest and walk among tea gardens.', description: 'A green, slow-paced tour of Sylhet. Take a small boat under the trees at Ratargul, see the rivers near Jaflong and walk through working tea gardens.', dates: [[9, 24], [23, 24], [44, 24]], itinerary: [day('Tea gardens', 'Arrive in Sylhet and visit Malnichora tea garden in the afternoon.'), day('Ratargul swamp forest', 'Boat ride through Ratargul, lunch nearby, evening free in the city.'), day('Jaflong and return', 'Visit Jaflong and return to Dhaka by night bus.')] },
  { ...LOCAL, title: 'Sundarbans River Cruise', place: 2, category: 'adventure', days: 4, nights: 3, price: 14500, childPrice: 9500, regularPrice: 16000, featured: true, images: [img('sundarbans'), img('sundarbans-crocodile')], summary: 'Three nights on a boat in the world’s largest mangrove forest.', description: 'Sleep on board and explore narrow canals by small boat with a forest guard and guide. Look for deer, crocodiles and birds, and watch the sun set over the mangroves.', includes: ['Boat cabin on sharing', 'All meals on board', 'Forest entry permit', 'Armed forest guard', 'Tour guide'], dates: [[16, 40], [37, 40]], itinerary: [day('Board at Khulna', 'Board the vessel, safety briefing and lunch as we sail south.'), day('Canals and wildlife', 'Early canal trip by small boat, forest walk in the afternoon.'), day('Kotka', 'Watchtower and beach walk at Kotka. Barbecue dinner on board.'), day('Return to Khulna', 'Stop at Karamjal before returning to Khulna.')] },
  { ...LOCAL, title: 'Bandarban Hills Escape', place: 3, category: 'hills', days: 3, nights: 2, price: 7200, childPrice: 4800, featured: true, images: [img('bandarban'), img('bandarban-river')], summary: 'Hilltop views at Nilgiri and Nilachal by open jeep.', description: 'Drive up through the hills by chander gari, stand above the valleys at Nilgiri and stay in a quiet hill resort.', dates: [[13, 20], [34, 20]], itinerary: [day('Nilachal sunset', 'Check in, lunch and an afternoon at Nilachal.'), day('Nilgiri and Chimbuk', 'Early jeep to Nilgiri with stops at Chimbuk and Shoilo Propat.'), day('Golden Temple and return', 'Visit the Golden Temple and return to Dhaka overnight.')] },
  { ...ABROAD, title: 'Nepal: Kathmandu and Nagarkot', place: 4, category: 'international', days: 5, nights: 4, price: 46500, childPrice: 38000, featured: true, images: [img('nepal'), img('nepal-snow')], summary: 'Temples, mountain sunrise and old city squares.', description: 'See the main temples and squares of the Kathmandu valley, then wake up to a mountain sunrise at Nagarkot.', dates: [[21, 18], [49, 18]], itinerary: [day('Arrive in Kathmandu', 'Airport pickup and an evening in Thamel.'), day('Kathmandu temples', 'Swayambhunath, Pashupatinath and Boudhanath.'), day('Nagarkot', 'Drive to Nagarkot for sunset.'), day('Sunrise and Bhaktapur', 'Mountain sunrise, then Bhaktapur Durbar Square.'), day('Fly home', 'Transfer to the airport.')] },
  { ...ABROAD, title: 'Maldives Honeymoon', place: 5, category: 'honeymoon', days: 4, nights: 3, price: 89000, childPrice: 65000, regularPrice: 96000, featured: true, images: [img('maldives'), img('maldives-aerial')], summary: 'Three nights by the lagoon with speedboat transfers.', description: 'A quiet island stay for two with breakfast and dinner, speedboat transfers and a sunset cruise.', dates: [[28, 12], [56, 12]], itinerary: [day('Island arrival', 'Speedboat to the resort and free time.'), day('Snorkelling', 'Guided snorkelling at the house reef.'), day('Sunset cruise', 'Free day with an evening cruise.'), day('Fly home', 'Speedboat to the airport.')] },
  { ...ABROAD, title: 'Phuket and Krabi Islands', place: 6, category: 'international', days: 5, nights: 4, price: 58500, childPrice: 47000, images: [img('thailand')], summary: 'Island hopping by long-tail boat with two beach towns.', description: 'Split your stay between Phuket and Krabi with a full-day island tour and plenty of free time.', dates: [[33, 20]], itinerary: [day('Arrive in Phuket', 'Transfer to the hotel and free evening.'), day('Island tour', 'Full-day boat trip with lunch.'), day('To Krabi', 'Morning transfer and beach afternoon.'), day('Free day', 'Relax or join an optional tour.'), day('Fly home', 'Transfer to the airport.')] },
  { ...ABROAD, title: 'Bali Family Holiday', place: 7, category: 'family', days: 6, nights: 5, price: 72000, childPrice: 56000, images: [img('bali')], summary: 'Lake temple, Ubud and easy beach days for all ages.', description: 'A relaxed family plan with short drives, a private vehicle and two free days.', dates: [[40, 16]], itinerary: [day('Arrive in Bali', 'Transfer to Kuta.'), day('Ulun Danu temple', 'Lake temple and Bedugul market.'), day('Ubud', 'Rice terraces and art market.'), day('Beach day', 'Free day at Sanur.'), day('Free day', 'Water park or shopping.'), day('Fly home', 'Transfer to the airport.')] },
];
export const people = [
  ['Demo Customer Farhana', '01711000001'], ['Demo Customer Tanvir', '01711000002'], ['Demo Customer Nusrat', '01811000003'], ['Demo Customer Imran', '01911000004'],
  ['Demo Customer Sadia', '01611000005'], ['Demo Customer Rakib', '01511000006'], ['Demo Customer Mitu', '01311000007'], ['Demo Customer Arif', '01411000008'],
];
export const guides = [
  { name: 'Demo Guide Kamal', phone: '01712000001', languages: ['Bangla', 'English'], expertise: 'Sundarbans and wildlife', dailyRate: 2500 },
  { name: 'Demo Guide Shila', phone: '01712000002', languages: ['Bangla', 'English', 'Hindi'], expertise: 'International groups', dailyRate: 3500 },
  { name: 'Demo Guide Uchai', phone: '01712000003', languages: ['Bangla', 'Marma'], expertise: 'Hill tracts', dailyRate: 2200 },
];
export const comments = [
  'The boat ride through Ratargul was the best part. Our guide was patient with my parents and the hotel was clean.',
  'Everything ran on time and the price was exactly what the page said. We will book again.',
  'Good food on the boat and we saw deer and a crocodile. The cabins are small but comfortable.',
  'Lovely weekend. The bus back was a little late, but the team kept us informed by phone.',
];
