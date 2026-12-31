// Bangla names and coordinates for places, keyed by destination slug. A destination that is not
// listed here still works everywhere; it only has no Bangla lettering and no pin on the map.
export const DHAKA = { bn: 'ঢাকা', lat: 23.8103, lng: 90.4125 };
const PLACES = {
  'coxs-bazar': { bn: 'কক্সবাজার', lat: 21.4272, lng: 91.98 },
  sylhet: { bn: 'সিলেট', lat: 24.8949, lng: 91.8687 },
  sundarbans: { bn: 'সুন্দরবন', lat: 22.05, lng: 89.5 },
  bandarban: { bn: 'বান্দরবান', lat: 22.1953, lng: 92.2184 },
  'saint-martin': { bn: 'সেন্ট মার্টিন', lat: 20.6237, lng: 92.3234 },
  'saint-martins': { bn: 'সেন্ট মার্টিন', lat: 20.6237, lng: 92.3234 },
  sajek: { bn: 'সাজেক', lat: 23.382, lng: 92.2938 },
  'sajek-valley': { bn: 'সাজেক', lat: 23.382, lng: 92.2938 },
  rangamati: { bn: 'রাঙামাটি', lat: 22.6533, lng: 92.1789 },
  khagrachhari: { bn: 'খাগড়াছড়ি', lat: 23.1193, lng: 91.9847 },
  kuakata: { bn: 'কুয়াকাটা', lat: 21.8167, lng: 90.1214 },
  sreemangal: { bn: 'শ্রীমঙ্গল', lat: 24.3065, lng: 91.7296 },
  srimangal: { bn: 'শ্রীমঙ্গল', lat: 24.3065, lng: 91.7296 },
  chattogram: { bn: 'চট্টগ্রাম', lat: 22.3569, lng: 91.7832 },
  rajshahi: { bn: 'রাজশাহী', lat: 24.3745, lng: 88.6042 },
  sunamganj: { bn: 'সুনামগঞ্জ', lat: 25.0658, lng: 91.395 },
  'tanguar-haor': { bn: 'টাঙ্গুয়ার হাওর', lat: 25.15, lng: 91.07 },
  nepal: { bn: 'নেপাল', lat: 27.7172, lng: 85.324 },
  maldives: { bn: 'মালদ্বীপ', lat: 4.1755, lng: 73.5093 },
  thailand: { bn: 'থাইল্যান্ড', lat: 7.8804, lng: 98.3923 },
  bali: { bn: 'বালি', lat: -8.65, lng: 115.2167 },
  india: { bn: 'ভারত', lat: 28.6139, lng: 77.209 },
  dubai: { bn: 'দুবাই', lat: 25.2048, lng: 55.2708 },
  bhutan: { bn: 'ভুটান', lat: 27.4728, lng: 89.639 },
  malaysia: { bn: 'মালয়েশিয়া', lat: 3.139, lng: 101.6869 },
};
export const placeOf = (slug) => PLACES[slug] ?? null;

// Straight-line distance, rounded so it does not claim more precision than it has.
export function kmFromDhaka({ lat, lng }) {
  const r = Math.PI / 180;
  const h = Math.sin(((lat - DHAKA.lat) * r) / 2) ** 2 + Math.cos(lat * r) * Math.cos(DHAKA.lat * r) * Math.sin(((lng - DHAKA.lng) * r) / 2) ** 2;
  const km = 12742 * Math.asin(Math.sqrt(h));
  return Math.round(km / 10) * 10;
}
