import type { City, Hotel, PeakPeriod, Rule, Bi } from "./types";

// All hotels below are fictional sample data for the prototype.

export const CITIES: City[] = [
  { id: "varanasi", name: { en: "Varanasi", hi: "वाराणसी" }, tagline: { en: "Ghats, temples and the Ganga aarti", hi: "घाट, मंदिर और गंगा आरती" }, hue: 22,
    story: { en: "One of the oldest living cities in the world, Kashi rises in stone steps from the Ganga. Mornings belong to boats and bells, evenings to the aarti.", hi: "दुनिया के सबसे पुराने जीवित शहरों में से एक, काशी गंगा से उठती पत्थर की सीढ़ियों का शहर है। सुबह नावों और घंटियों की, शाम आरती की।" },
    highlights: [
      { en: "Ganga aarti at Dashashwamedh Ghat", hi: "दशाश्वमेध घाट पर गंगा आरती" },
      { en: "Kashi Vishwanath temple", hi: "काशी विश्वनाथ मंदिर" },
      { en: "Sunrise boat ride along the ghats", hi: "घाटों पर सूर्योदय की नाव यात्रा" },
      { en: "Sarnath, where the Buddha first taught", hi: "सारनाथ, जहां बुद्ध ने पहला उपदेश दिया" },
    ],
  },
  { id: "ayodhya", name: { en: "Ayodhya", hi: "अयोध्या" }, tagline: { en: "Shri Ram Janmabhoomi and the Saryu", hi: "श्री राम जन्मभूमि और सरयू" }, hue: 38,
    story: { en: "The birthplace of Shri Ram, on the banks of the Saryu. Temples, ghats and, at Deepotsav, a riverfront lit by lakhs of diyas.", hi: "सरयू के तट पर श्री राम की जन्मभूमि। मंदिर, घाट, और दीपोत्सव पर लाखों दीयों से जगमगाता नदी तट।" },
    highlights: [
      { en: "Shri Ram Janmabhoomi temple", hi: "श्री राम जन्मभूमि मंदिर" },
      { en: "Ram ki Paidi on the Saryu", hi: "सरयू तट पर राम की पैड़ी" },
      { en: "Hanuman Garhi", hi: "हनुमान गढ़ी" },
      { en: "Kanak Bhawan", hi: "कनक भवन" },
    ],
  },
  { id: "prayagraj", name: { en: "Prayagraj", hi: "प्रयागराज" }, tagline: { en: "Triveni Sangam and the Magh Mela", hi: "त्रिवेणी संगम और माघ मेला" }, hue: 200,
    story: { en: "Where the Ganga and Yamuna meet the hidden Saraswati at the Triveni Sangam, and where millions gather for the Magh Mela and the Kumbh.", hi: "जहां त्रिवेणी संगम पर गंगा और यमुना अदृश्य सरस्वती से मिलती हैं, और जहां माघ मेले व कुंभ के लिए करोड़ों लोग आते हैं।" },
    highlights: [
      { en: "Boat ride to the Triveni Sangam", hi: "त्रिवेणी संगम तक नाव यात्रा" },
      { en: "Magh Mela and Kumbh", hi: "माघ मेला और कुंभ" },
      { en: "Anand Bhawan", hi: "आनंद भवन" },
      { en: "Bade Hanuman ji temple", hi: "बड़े हनुमान जी मंदिर" },
    ],
  },
  { id: "lucknow", name: { en: "Lucknow", hi: "लखनऊ" }, tagline: { en: "Nawabi heritage and Awadhi food", hi: "नवाबी विरासत और अवधी खाना" }, hue: 330,
    story: { en: "The city of Nawabs, known for grand Awadhi architecture, its famous tehzeeb and some of India's finest kebabs and biryani.", hi: "नवाबों का शहर, अपनी भव्य अवधी वास्तुकला, मशहूर तहज़ीब और देश के बेहतरीन कबाब व बिरयानी के लिए जाना जाता है।" },
    highlights: [
      { en: "Bara Imambara and its Bhool Bhulaiya", hi: "बड़ा इमामबाड़ा और भूल भुलैया" },
      { en: "Rumi Darwaza", hi: "रूमी दरवाज़ा" },
      { en: "Awadhi food in Aminabad and Chowk", hi: "अमीनाबाद और चौक में अवधी खाना" },
      { en: "An evening walk in Hazratganj", hi: "हज़रतगंज में शाम की सैर" },
    ],
  },
];

export const AMENITIES: Record<string, Bi> = {
  ac: { en: "Air conditioning", hi: "एसी" },
  wifi: { en: "Free Wi-Fi", hi: "फ्री वाई-फाई" },
  parking: { en: "Parking", hi: "पार्किंग" },
  breakfast: { en: "Breakfast available", hi: "नाश्ता उपलब्ध" },
  hotwater: { en: "24-hour hot water", hi: "24 घंटे गर्म पानी" },
  lift: { en: "Lift", hi: "लिफ्ट" },
  family: { en: "Family friendly", hi: "परिवार के लिए उपयुक्त" },
  veg: { en: "Pure veg kitchen", hi: "शुद्ध शाकाहारी रसोई" },
  power: { en: "Power backup", hi: "पावर बैकअप" },
};

const std = (allot: number): Hotel["rooms"][number] => ({
  id: "std",
  name: { en: "Standard Double", hi: "स्टैंडर्ड डबल" },
  maxGuests: 2,
  allowsExtraGuest: true,
  allotment: allot,
});
const dlx = (allot: number): Hotel["rooms"][number] => ({
  id: "dlx",
  name: { en: "Deluxe Double", hi: "डीलक्स डबल" },
  maxGuests: 2,
  allowsExtraGuest: true,
  allotment: allot,
});

export const HOTELS: Hotel[] = [
  {
    id: "h-vns-1", cityId: "varanasi", name: { en: "Ganga Darshan Residency", hi: "गंगा दर्शन रेजीडेंसी" },
    area: { en: "Assi Ghat", hi: "अस्सी घाट" }, category: "standard",
    amenities: ["ac", "wifi", "hotwater", "veg", "power"],
    description: { en: "Quiet rooms a short walk from Assi Ghat, with a rooftop view of the river.", hi: "अस्सी घाट से कुछ कदम पर शांत कमरे, छत से गंगा का दृश्य।" },
    checkIn: "12:00", checkOut: "11:00", phone: "+91 90000 10001", rooms: [std(3), dlx(1)], status: "active",
    distanceKm: 0.4, landmark: { en: "Assi Ghat", hi: "अस्सी घाट" },
    confirmMode: "request", rating: { avg: 4.5, count: 212 },
  },
  {
    id: "h-vns-2", cityId: "varanasi", name: { en: "Kashi Vishram Inn", hi: "काशी विश्राम इन" },
    area: { en: "Godowlia", hi: "गोदौलिया" }, category: "budget",
    amenities: ["ac", "wifi", "hotwater", "family"],
    description: { en: "Simple, clean rooms near Kashi Vishwanath corridor. Good for early darshan.", hi: "काशी विश्वनाथ कॉरिडोर के पास साफ़-सुथरे कमरे। सुबह दर्शन के लिए सुविधाजनक।" },
    checkIn: "12:00", checkOut: "10:00", phone: "+91 90000 10002", rooms: [std(4)], status: "active",
    distanceKm: 0.8, landmark: { en: "Kashi Vishwanath", hi: "काशी विश्वनाथ" },
    confirmMode: "instant", rating: { avg: 4.2, count: 168 },
  },
  {
    id: "h-vns-3", cityId: "varanasi", name: { en: "Sarnath Garden Stay", hi: "सारनाथ गार्डन स्टे" },
    area: { en: "Sarnath", hi: "सारनाथ" }, category: "premium",
    amenities: ["ac", "wifi", "parking", "breakfast", "lift", "family", "power"],
    description: { en: "Garden property with parking, away from the old-city crowd.", hi: "पार्किंग के साथ बगीचे वाली प्रॉपर्टी, पुराने शहर की भीड़ से दूर।" },
    checkIn: "13:00", checkOut: "11:00", phone: "+91 90000 10003", rooms: [std(3), dlx(2)], status: "active",
    distanceKm: 10, landmark: { en: "Dashashwamedh Ghat", hi: "दशाश्वमेध घाट" },
    confirmMode: "instant", rating: { avg: 4.7, count: 96 },
  },
  {
    id: "h-ayd-1", cityId: "ayodhya", name: { en: "Saryu Tat Niwas", hi: "सरयू तट निवास" },
    area: { en: "Naya Ghat", hi: "नया घाट" }, category: "standard",
    amenities: ["ac", "wifi", "hotwater", "veg", "parking"],
    description: { en: "Riverside stay near Ram ki Paidi, with a pure veg kitchen.", hi: "राम की पैड़ी के पास नदी किनारे ठहराव, शुद्ध शाकाहारी रसोई।" },
    checkIn: "12:00", checkOut: "11:00", phone: "+91 90000 20001", rooms: [std(3), dlx(1)], status: "active",
    distanceKm: 1.2, landmark: { en: "Ram Janmabhoomi", hi: "राम जन्मभूमि" },
    confirmMode: "instant", rating: { avg: 4.6, count: 141 },
  },
  {
    id: "h-ayd-2", cityId: "ayodhya", name: { en: "Awadh Pilgrim Lodge", hi: "अवध पिलग्रिम लॉज" },
    area: { en: "Tedhi Bazar", hi: "टेढ़ी बाज़ार" }, category: "budget",
    amenities: ["ac", "hotwater", "family", "power"],
    description: { en: "Budget lodge on the main road, easy auto access to the temple.", hi: "मुख्य सड़क पर बजट लॉज, मंदिर तक ऑटो से आसान पहुंच।" },
    checkIn: "12:00", checkOut: "10:00", phone: "+91 90000 20002", rooms: [std(5)], status: "active",
    distanceKm: 2.0, landmark: { en: "Ram Janmabhoomi", hi: "राम जन्मभूमि" },
    confirmMode: "request", rating: { avg: 4.0, count: 88 },
  },
  {
    id: "h-ayd-3", cityId: "ayodhya", name: { en: "Kanak Bhawan Suites", hi: "कनक भवन सुइट्स" },
    area: { en: "Ram Path", hi: "राम पथ" }, category: "premium",
    amenities: ["ac", "wifi", "breakfast", "lift", "parking", "veg", "power"],
    description: { en: "Newer property on Ram Path with lift and breakfast.", hi: "राम पथ पर नई प्रॉपर्टी, लिफ्ट और नाश्ते के साथ।" },
    checkIn: "13:00", checkOut: "11:00", phone: "+91 90000 20003", rooms: [std(2), dlx(2)], status: "under_review",
    distanceKm: 0.9, landmark: { en: "Ram Janmabhoomi", hi: "राम जन्मभूमि" },
    confirmMode: "instant", rating: { avg: 4.8, count: 12 },
  },
  {
    id: "h-pry-1", cityId: "prayagraj", name: { en: "Sangam Vatika", hi: "संगम वाटिका" },
    area: { en: "Daraganj", hi: "दारागंज" }, category: "standard",
    amenities: ["ac", "wifi", "hotwater", "parking", "veg"],
    description: { en: "Closest of our partners to the Sangam, with boat booking help at the desk.", hi: "संगम के सबसे पास, रिसेप्शन पर नाव बुकिंग में मदद।" },
    checkIn: "12:00", checkOut: "11:00", phone: "+91 90000 30001", rooms: [std(3), dlx(1)], status: "active",
    distanceKm: 1.5, landmark: { en: "Triveni Sangam", hi: "त्रिवेणी संगम" },
    confirmMode: "request", rating: { avg: 4.4, count: 73 },
  },
  {
    id: "h-pry-2", cityId: "prayagraj", name: { en: "Civil Lines Comfort", hi: "सिविल लाइन्स कम्फर्ट" },
    area: { en: "Civil Lines", hi: "सिविल लाइन्स" }, category: "premium",
    amenities: ["ac", "wifi", "breakfast", "lift", "parking", "power"],
    description: { en: "Business-style hotel near the station and markets.", hi: "स्टेशन और बाज़ार के पास बिज़नेस-स्टाइल होटल।" },
    checkIn: "12:00", checkOut: "11:00", phone: "+91 90000 30002", rooms: [std(3), dlx(2)], status: "active",
    distanceKm: 7, landmark: { en: "Triveni Sangam", hi: "त्रिवेणी संगम" },
    confirmMode: "instant", rating: { avg: 4.6, count: 119 },
  },
  {
    id: "h-lko-1", cityId: "lucknow", name: { en: "Hazratganj Heritage Rooms", hi: "हज़रतगंज हेरिटेज रूम्स" },
    area: { en: "Hazratganj", hi: "हज़रतगंज" }, category: "premium",
    amenities: ["ac", "wifi", "breakfast", "lift", "power"],
    description: { en: "Central location for shopping and Awadhi food.", hi: "खरीदारी और अवधी खाने के लिए शहर के बीच में।" },
    checkIn: "12:00", checkOut: "11:00", phone: "+91 90000 40001", rooms: [std(3), dlx(2)], status: "active",
    distanceKm: 3, landmark: { en: "Bara Imambara", hi: "बड़ा इमामबाड़ा" },
    confirmMode: "instant", rating: { avg: 4.7, count: 154 },
  },
  {
    id: "h-lko-2", cityId: "lucknow", name: { en: "Gomti Nagar Stay", hi: "गोमती नगर स्टे" },
    area: { en: "Gomti Nagar", hi: "गोमती नगर" }, category: "standard",
    amenities: ["ac", "wifi", "parking", "family", "hotwater"],
    description: { en: "Family rooms with parking in a quiet residential area.", hi: "शांत रिहायशी इलाके में पार्किंग वाले फैमिली रूम।" },
    checkIn: "12:00", checkOut: "11:00", phone: "+91 90000 40002", rooms: [std(4)], status: "active",
    distanceKm: 9, landmark: { en: "Bara Imambara", hi: "बड़ा इमामबाड़ा" },
    confirmMode: "request", rating: { avg: 4.3, count: 61 },
  },
];

// Initial values from requirement v1.3. "stated" = given by MOS; "pending" = a
// Section 18 decision with a draft value, not live in production until MOS
// approves it in writing. `recommended` is the value proposed in the gap review
// (December 2026); the owner decides. "on/off" rules use 1 = on, 0 = off.
export const DEFAULT_RULES: Rule[] = [
  // Membership
  { group: "membership", key: "membership_price", label: "Annual membership price", value: 10000, unit: "₹ + GST", status: "stated", note: "Section 2", recommended: 10000 },
  { group: "membership", key: "membership_points", label: "Annual membership points", value: 15000, unit: "points", status: "stated", note: "Section 2", recommended: 15000 },
  { group: "membership", key: "membership_days", label: "Membership validity", value: 365, unit: "days", status: "stated", note: "From payment date", recommended: 365 },
  { group: "membership", key: "launch_enabled", label: "Launch pass", value: 1, unit: "on/off", status: "pending", note: "New proposal", recommended: 1, why: "15 nights for ₹10,000 in Varanasi, for the first members only. If every night is used MOS loses about ₹1,100 on a pass, so it is capped and works as a launch marketing cost." },
  { group: "membership", key: "launch_price", label: "Launch pass price", value: 10000, unit: "₹ + GST", status: "pending", note: "From the launch ads", recommended: 10000 },
  { group: "membership", key: "launch_points", label: "Launch pass points", value: 22500, unit: "points", status: "pending", note: "15 nights at the flat rate", recommended: 22500 },
  { group: "membership", key: "launch_days", label: "Launch pass validity", value: 90, unit: "days", status: "pending", note: "From the launch ads", recommended: 90 },
  { group: "membership", key: "launch_seats", label: "Launch passes on sale", value: 100, unit: "passes", status: "pending", note: "From the launch ads", recommended: 100, why: "Caps the most the offer can cost. The number left on the site is the real count, never a made-up one." },
  { group: "membership", key: "starter_enabled", label: "Yatra plan (entry plan)", value: 1, unit: "on/off", status: "approved", note: "New proposal", recommended: 1, why: "₹10,000 up front is a big first step for a family that visits once or twice a year. A smaller plan lets them try MOS, and most upgrades come from people who have stayed once." },
  { group: "membership", key: "starter_price", label: "Yatra plan price", value: 3500, unit: "₹ + GST", status: "approved", note: "New proposal", recommended: 3500, why: "Priced so a point costs more than on the annual plan (₹0.78 against ₹0.67), which makes the annual plan the better deal." },
  { group: "membership", key: "starter_points", label: "Yatra plan points", value: 4500, unit: "points", status: "approved", note: "New proposal", recommended: 4500, why: "Three nights at the recommended flat rate." },
  { group: "membership", key: "topup_price", label: "Top-up price", value: 5000, unit: "₹ + GST", status: "stated", note: "Section 2", recommended: 5000 },
  { group: "membership", key: "topup_points", label: "Top-up points", value: 5000, unit: "points", status: "stated", note: "Expire at membership-year end", recommended: 5000 },
  { group: "membership", key: "topup_cutoff_days", label: "Top-up closes before year end", value: 30, unit: "days", status: "approved", note: "Decision 8", recommended: 30, why: "Top-up points expire with the membership year, so a late top-up is mostly lost. Close top-ups in the last 30 days and offer renewal instead." },
  { group: "membership", key: "renewal_price", label: "Renewal price", value: 10000, unit: "₹ + GST", status: "stated", note: "Section 2", recommended: 10000 },
  { group: "membership", key: "renewal_points", label: "Renewal points", value: 15000, unit: "points", status: "stated", note: "Section 2", recommended: 15000 },
  { group: "membership", key: "early_renew_from_expiry", label: "Early renewal starts after current year", value: 0, unit: "on/off", status: "pending", note: "Decision 7, changed for the 365-day rule", recommended: 0, why: "A company must use up an advance for services within 365 days, or it can be treated as a public deposit (Companies Deposits Rules 2014). Adding the new year after the old one takes money for nights more than 365 days away. Confirm with a lawyer." },
  { group: "membership", key: "renew_carry_cap", label: "Unused points carried forward on renewal", value: 0, unit: "points (max)", status: "pending", note: "Decision 6, changed for the 365-day rule", recommended: 0, why: "Carrying paid points past 365 days has the same deposit problem as above. A free night on renewal replaces it: a gift is not an advance." },
  { group: "membership", key: "renew_carry_days", label: "Carried points stay valid for", value: 90, unit: "days after old expiry", status: "approved", note: "Decision 6", recommended: 90, why: "Long enough to plan one more trip, short enough that carried points do not pile up year after year." },
  { group: "membership", key: "renew_gift_points", label: "Free points on renewal", value: 1500, unit: "points", status: "pending", note: "Replaces carry forward", recommended: 1500, why: "One free night, about ₹700, as the reason to renew." },
  { group: "membership", key: "ref_enabled", label: "Refer a friend", value: 1, unit: "on/off", status: "pending", note: "New proposal", recommended: 1, why: "One level only: a member earns for a friend they invite, never for that friend's friends. Multi-level rewards for joining are banned as pyramid schemes." },
  { group: "membership", key: "ref_points", label: "Free points to each of the two friends", value: 1500, unit: "points", status: "pending", note: "New proposal", recommended: 1500, why: "One free night each, about ₹1,400 a referral in hotel payouts. Never cash." },
  { group: "membership", key: "ref_cap", label: "Rewarded referrals per member", value: 5, unit: "a year", status: "pending", note: "New proposal", recommended: 5, why: "Keeps it a thank-you between friends, not a way to earn a living." },
  { group: "membership", key: "ref_days", label: "Free nights stay valid for", value: 90, unit: "days", status: "pending", note: "New proposal", recommended: 90 },
  { group: "membership", key: "cooling_off_days", label: "Membership refund window", value: 7, unit: "days, if no points used", status: "approved", note: "Decision 18", recommended: 7, why: "Removes the risk of buying, costs little because nobody has stayed yet, and avoids payment disputes." },
  { group: "membership", key: "gst_pct", label: "GST on membership", value: 18, unit: "%", status: "pending", note: "Decision 15: CA to confirm", recommended: 18, why: "Placeholder until the CA confirms how membership, points and stays are taxed." },
  // Booking
  { group: "booking", key: "single_night_points", label: "Single-night stay", value: 1500, unit: "points / night", status: "approved", note: "Section 3", recommended: 1500, why: "At 1,000 points a member can take 15 single nights, which costs ₹10,500 in payouts against ₹10,000 collected. At 1,500 the most anyone can take is 10 nights (₹7,000)." },
  { group: "booking", key: "consecutive_points", label: "Two or more nights", value: 1500, unit: "points / night", status: "approved", note: "Section 3", recommended: 1500, why: "One flat rate is easy to sell (\"10 nights a year\"), stops members splitting trips into single nights, and still covers the payout." },
  { group: "booking", key: "gap_nights", label: "Gap between single-night stays", value: 0, unit: "night(s)", status: "approved", note: "Decision 3", recommended: 0, why: "Needed only while single nights are cheaper than longer stays. With one flat rate it can be switched off, which also removes a confusing rule for members." },
  { group: "booking", key: "third_guest_charge", label: "Third guest charge to member", value: 1000, unit: "₹ / night", status: "approved", note: "Decision 10", recommended: 1000, why: "Covers the extra payout with room to spare. Children under 10 sharing beds should be free (policy text)." },
  { group: "booking", key: "max_active_bookings", label: "Upcoming bookings at one time", value: 3, unit: "bookings", status: "approved", note: "Decision 11", recommended: 3, why: "Stops points being used to hold rooms for resale, while still allowing a family to plan a few trips ahead." },
  { group: "booking", key: "free_cancel_days", label: "Free cancellation until", value: 2, unit: "days before check-in", status: "approved", note: "Decision 16", recommended: 2 },
  { group: "booking", key: "late_cancel_forfeit_pct", label: "Points kept on a late cancellation", value: 50, unit: "%", status: "approved", note: "Decision 16", recommended: 50, why: "Fair to the member, and pays the hotel its share for the room it held." },
  { group: "booking", key: "hold_minutes", label: "Checkout room hold", value: 10, unit: "minutes", status: "stated", note: "Section 9", recommended: 10 },
  // Peak dates
  { group: "peak", key: "peak_enabled", label: "Peak-date pricing", value: 1, unit: "on/off", status: "approved", note: "New proposal", recommended: 1, why: "Without it, hotels black out melas and festivals, which are exactly when members want to travel." },
  { group: "peak", key: "peak_points_pct", label: "Points on peak nights", value: 150, unit: "% of normal", status: "approved", note: "New proposal", recommended: 150 },
  { group: "peak", key: "peak_payout", label: "Hotel payout on peak nights", value: 1000, unit: "₹ / room / night", status: "approved", note: "New proposal", recommended: 1000, why: "A better rate on peak nights is what gets hotels to keep rooms open for MOS." },
  // Hotels
  { group: "hotel", key: "hotel_payout", label: "Hotel payout, up to 2 guests", value: 700, unit: "₹ / room / night", status: "stated", note: "Section 4", recommended: 700 },
  { group: "hotel", key: "third_guest_payout", label: "Third guest payout to hotel", value: 500, unit: "₹ / night", status: "approved", note: "Decision 10", recommended: 500 },
  { group: "hotel", key: "instant_confirm", label: "Instant confirmation on guaranteed rooms", value: 1, unit: "on/off", status: "approved", note: "Decision 12", recommended: 1, why: "Hotels that guarantee their allotment get bookings confirmed at once. Waiting up to 2 hours loses bookings, especially for same-day darshan trips." },
  { group: "hotel", key: "confirm_hours", label: "Hotel confirmation deadline (request hotels)", value: 2, unit: "hours", status: "approved", note: "Decision 12", recommended: 2, why: "Count only 8 AM to 9 PM, so a booking made at night is due by 10 AM." },
  { group: "hotel", key: "late_share_pct", label: "Hotel share for a late cancellation or no-show", value: 50, unit: "% of payout", status: "approved", note: "Decision 17", recommended: 50, why: "The hotel held the room, so it gets something. Matches the points the member gives up." },
  { group: "hotel", key: "hotel_failure_penalty", label: "Hotel failure deduction", value: 700, unit: "₹ per failed booking", status: "approved", note: "Decision 17", recommended: 700, why: "Pays for moving the guest. Three failures in a year should trigger a review or suspension." },
  { group: "hotel", key: "hotel_failure_bonus", label: "Apology points to member after a hotel failure", value: 500, unit: "points", status: "approved", note: "Decision 17", recommended: 500 },
  { group: "hotel", key: "blackout_cap_days", label: "Blackout days allowed per hotel", value: 24, unit: "days / year", status: "approved", note: "New proposal", recommended: 24, why: "Put in the hotel agreement, so a hotel cannot close every festival to MOS." },
  { group: "hotel", key: "settlement_cycle_days", label: "Hotel settlement cycle", value: 7, unit: "days", status: "approved", note: "Decision 19", recommended: 7, why: "Small hotels need cash flow. Weekly payouts in the first six months build trust, then move to fortnightly." },
];

// High-demand dates. Magh Mela 2027 dates are from Incredible India; the others
// are approximate and must be confirmed against the panchang before launch.
export const PEAKS: PeakPeriod[] = [
  { id: "pk-ny", cityId: "all", name: { en: "New Year week", hi: "नव वर्ष सप्ताह" }, from: "2026-12-30", to: "2027-01-02", confirmed: true },
  { id: "pk-magh", cityId: "prayagraj", name: { en: "Magh Mela", hi: "माघ मेला" }, from: "2027-01-15", to: "2027-03-06", confirmed: true },
  { id: "pk-shiv", cityId: "varanasi", name: { en: "Mahashivratri", hi: "महाशिवरात्रि" }, from: "2027-03-05", to: "2027-03-07", confirmed: false },
  { id: "pk-ram", cityId: "ayodhya", name: { en: "Ram Navami", hi: "राम नवमी" }, from: "2027-04-13", to: "2027-04-16", confirmed: false },
  { id: "pk-dip", cityId: "ayodhya", name: { en: "Deepotsav", hi: "दीपोत्सव" }, from: "2027-10-27", to: "2027-10-30", confirmed: false },
  { id: "pk-dev", cityId: "varanasi", name: { en: "Dev Deepawali", hi: "देव दीपावली" }, from: "2027-11-12", to: "2027-11-15", confirmed: false },
];

export const SEED_TODAY = "2026-12-20";
