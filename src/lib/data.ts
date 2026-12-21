import type { City, Hotel, Rule, Bi } from "./types";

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
  },
  {
    id: "h-vns-2", cityId: "varanasi", name: { en: "Kashi Vishram Inn", hi: "काशी विश्राम इन" },
    area: { en: "Godowlia", hi: "गोदौलिया" }, category: "budget",
    amenities: ["ac", "wifi", "hotwater", "family"],
    description: { en: "Simple, clean rooms near Kashi Vishwanath corridor. Good for early darshan.", hi: "काशी विश्वनाथ कॉरिडोर के पास साफ़-सुथरे कमरे। सुबह दर्शन के लिए सुविधाजनक।" },
    checkIn: "12:00", checkOut: "10:00", phone: "+91 90000 10002", rooms: [std(4)], status: "active",
    distanceKm: 0.8, landmark: { en: "Kashi Vishwanath", hi: "काशी विश्वनाथ" },
  },
  {
    id: "h-vns-3", cityId: "varanasi", name: { en: "Sarnath Garden Stay", hi: "सारनाथ गार्डन स्टे" },
    area: { en: "Sarnath", hi: "सारनाथ" }, category: "premium",
    amenities: ["ac", "wifi", "parking", "breakfast", "lift", "family", "power"],
    description: { en: "Garden property with parking, away from the old-city crowd.", hi: "पार्किंग के साथ बगीचे वाली प्रॉपर्टी, पुराने शहर की भीड़ से दूर।" },
    checkIn: "13:00", checkOut: "11:00", phone: "+91 90000 10003", rooms: [std(3), dlx(2)], status: "active",
    distanceKm: 10, landmark: { en: "Dashashwamedh Ghat", hi: "दशाश्वमेध घाट" },
  },
  {
    id: "h-ayd-1", cityId: "ayodhya", name: { en: "Saryu Tat Niwas", hi: "सरयू तट निवास" },
    area: { en: "Naya Ghat", hi: "नया घाट" }, category: "standard",
    amenities: ["ac", "wifi", "hotwater", "veg", "parking"],
    description: { en: "Riverside stay near Ram ki Paidi, with a pure veg kitchen.", hi: "राम की पैड़ी के पास नदी किनारे ठहराव, शुद्ध शाकाहारी रसोई।" },
    checkIn: "12:00", checkOut: "11:00", phone: "+91 90000 20001", rooms: [std(3), dlx(1)], status: "active",
    distanceKm: 1.2, landmark: { en: "Ram Janmabhoomi", hi: "राम जन्मभूमि" },
  },
  {
    id: "h-ayd-2", cityId: "ayodhya", name: { en: "Awadh Pilgrim Lodge", hi: "अवध पिलग्रिम लॉज" },
    area: { en: "Tedhi Bazar", hi: "टेढ़ी बाज़ार" }, category: "budget",
    amenities: ["ac", "hotwater", "family", "power"],
    description: { en: "Budget lodge on the main road, easy auto access to the temple.", hi: "मुख्य सड़क पर बजट लॉज, मंदिर तक ऑटो से आसान पहुंच।" },
    checkIn: "12:00", checkOut: "10:00", phone: "+91 90000 20002", rooms: [std(5)], status: "active",
    distanceKm: 2.0, landmark: { en: "Ram Janmabhoomi", hi: "राम जन्मभूमि" },
  },
  {
    id: "h-ayd-3", cityId: "ayodhya", name: { en: "Kanak Bhawan Suites", hi: "कनक भवन सुइट्स" },
    area: { en: "Ram Path", hi: "राम पथ" }, category: "premium",
    amenities: ["ac", "wifi", "breakfast", "lift", "parking", "veg", "power"],
    description: { en: "Newer property on Ram Path with lift and breakfast.", hi: "राम पथ पर नई प्रॉपर्टी, लिफ्ट और नाश्ते के साथ।" },
    checkIn: "13:00", checkOut: "11:00", phone: "+91 90000 20003", rooms: [std(2), dlx(2)], status: "under_review",
    distanceKm: 0.9, landmark: { en: "Ram Janmabhoomi", hi: "राम जन्मभूमि" },
  },
  {
    id: "h-pry-1", cityId: "prayagraj", name: { en: "Sangam Vatika", hi: "संगम वाटिका" },
    area: { en: "Daraganj", hi: "दारागंज" }, category: "standard",
    amenities: ["ac", "wifi", "hotwater", "parking", "veg"],
    description: { en: "Closest of our partners to the Sangam, with boat booking help at the desk.", hi: "संगम के सबसे पास, रिसेप्शन पर नाव बुकिंग में मदद।" },
    checkIn: "12:00", checkOut: "11:00", phone: "+91 90000 30001", rooms: [std(3), dlx(1)], status: "active",
    distanceKm: 1.5, landmark: { en: "Triveni Sangam", hi: "त्रिवेणी संगम" },
  },
  {
    id: "h-pry-2", cityId: "prayagraj", name: { en: "Civil Lines Comfort", hi: "सिविल लाइन्स कम्फर्ट" },
    area: { en: "Civil Lines", hi: "सिविल लाइन्स" }, category: "premium",
    amenities: ["ac", "wifi", "breakfast", "lift", "parking", "power"],
    description: { en: "Business-style hotel near the station and markets.", hi: "स्टेशन और बाज़ार के पास बिज़नेस-स्टाइल होटल।" },
    checkIn: "12:00", checkOut: "11:00", phone: "+91 90000 30002", rooms: [std(3), dlx(2)], status: "active",
    distanceKm: 7, landmark: { en: "Triveni Sangam", hi: "त्रिवेणी संगम" },
  },
  {
    id: "h-lko-1", cityId: "lucknow", name: { en: "Hazratganj Heritage Rooms", hi: "हज़रतगंज हेरिटेज रूम्स" },
    area: { en: "Hazratganj", hi: "हज़रतगंज" }, category: "premium",
    amenities: ["ac", "wifi", "breakfast", "lift", "power"],
    description: { en: "Central location for shopping and Awadhi food.", hi: "खरीदारी और अवधी खाने के लिए शहर के बीच में।" },
    checkIn: "12:00", checkOut: "11:00", phone: "+91 90000 40001", rooms: [std(3), dlx(2)], status: "active",
    distanceKm: 3, landmark: { en: "Bara Imambara", hi: "बड़ा इमामबाड़ा" },
  },
  {
    id: "h-lko-2", cityId: "lucknow", name: { en: "Gomti Nagar Stay", hi: "गोमती नगर स्टे" },
    area: { en: "Gomti Nagar", hi: "गोमती नगर" }, category: "standard",
    amenities: ["ac", "wifi", "parking", "family", "hotwater"],
    description: { en: "Family rooms with parking in a quiet residential area.", hi: "शांत रिहायशी इलाके में पार्किंग वाले फैमिली रूम।" },
    checkIn: "12:00", checkOut: "11:00", phone: "+91 90000 40002", rooms: [std(4)], status: "active",
    distanceKm: 9, landmark: { en: "Bara Imambara", hi: "बड़ा इमामबाड़ा" },
  },
];

// Initial values from requirement v1.3. Pending = not yet approved in writing by MOS.
export const DEFAULT_RULES: Rule[] = [
  { key: "membership_price", label: "Membership price", value: 10000, unit: "₹ + GST", status: "stated", note: "Section 2" },
  { key: "membership_points", label: "Membership points", value: 15000, unit: "points", status: "stated", note: "Section 2" },
  { key: "membership_days", label: "Membership validity", value: 365, unit: "days", status: "stated", note: "From payment date" },
  { key: "topup_price", label: "Top-up price", value: 5000, unit: "₹ + GST", status: "stated", note: "Section 2" },
  { key: "topup_points", label: "Top-up points", value: 5000, unit: "points", status: "stated", note: "Expire at membership-year end" },
  { key: "renewal_price", label: "Renewal price", value: 10000, unit: "₹ + GST", status: "stated", note: "Section 2" },
  { key: "renewal_points", label: "Renewal points", value: 15000, unit: "points", status: "stated", note: "New 365 days from payment" },
  { key: "gst_pct", label: "GST on membership", value: 18, unit: "%", status: "pending", note: "Confirm with CA (Decision 15)" },
  { key: "single_night_points", label: "Single-night booking", value: 1000, unit: "points / night", status: "stated", note: "Section 3" },
  { key: "consecutive_points", label: "Consecutive nights", value: 2000, unit: "points / night", status: "stated", note: "Two or more nights" },
  { key: "gap_nights", label: "Gap between single-night stays", value: 1, unit: "night(s)", status: "pending", note: "Decision 3: counting method" },
  { key: "third_guest_charge", label: "Third guest charge to member", value: 1000, unit: "₹ / night", status: "pending", note: "Decision 10" },
  { key: "third_guest_payout", label: "Third guest payout to hotel", value: 500, unit: "₹ / night", status: "pending", note: "Decision 10" },
  { key: "hotel_payout", label: "Hotel payout, up to 2 guests", value: 700, unit: "₹ / room / night", status: "stated", note: "Section 4" },
  { key: "hold_minutes", label: "Checkout room hold", value: 10, unit: "minutes", status: "stated", note: "Section 9" },
  { key: "confirm_hours", label: "Hotel confirmation deadline", value: 2, unit: "hours", status: "pending", note: "Decision 12" },
  { key: "topup_cutoff_days", label: "Top-up warning before year end", value: 30, unit: "days", status: "pending", note: "Decision 8" },
  { key: "free_cancel_days", label: "Free cancellation before check-in", value: 2, unit: "days", status: "pending", note: "Decision 16" },
];

export const SEED_TODAY = "2026-12-20";
