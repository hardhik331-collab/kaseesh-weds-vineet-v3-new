/**
 * Single source of truth for every word, date and link on the invitation.
 * Anything marked PLACEHOLDER must be replaced before invitations go out
 * (see PLACEHOLDERS.md in the project root).
 */

export const TIMEZONE = "Asia/Kolkata";

export const couple = {
  greeting: "॥ जय जिनेन्द्र ॥",
  bride: {
    name: "Kaseesh",
    fullName: "Kaseesh Bothra",
    nameHi: "कसीश",
    parents: "Smt. Manju & Shri Ramesh Kumar ji Bothra",
    grandparents: "Smt. Shanti Devi & Shri Parasmal ji",
    relation: "daughter of",
  },
  groom: {
    name: "Vineet",
    fullName: "Vineet Bohra",
    nameHi: "विनीत",
    parents: "Smt. Chandra Devi & Shri Gautamchand ji Bohra",
    grandparents: "Smt. Dhai Devi & Shri Bhagwandas ji",
    relation: "son of",
  },
  hostFamily: "Bothra family",
  welcome:
    "With the blessings of the Tirthankaras and our elders, the Bothra family warmly invites you to celebrate a new beginning.",
  dateLine: "10 February 2027",
  cityLine: "Balotra, Rajasthan",
  signOff: "With love and folded hands, the Bothra family",
};

export const venue = {
  name: "The Grand Bahubali Resort",
  city: "Balotra, Rajasthan",
  // PLACEHOLDER: full street address
  address: "Balotra, Rajasthan, India (full address to be added)",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=The+Grand+Bahubali+Resort+Balotra",
  // PLACEHOLDER: approved family contact (digits only, with country code)
  contactName: "Family contact (to be added)",
  phone: "",
  travelNotes: [
    // PLACEHOLDER: confirm travel notes
    "Nearest railway station: Balotra Junction (please confirm).",
    "Nearest airport: Jodhpur, about two hours by road (please confirm).",
    "Stay and pick-up details will be shared with each family closer to the date.",
  ],
};

export type Celebration = {
  id: string;
  title: string;
  line: string;
  dayLabel: string;
  timeLabel: string;
  start: string; // ISO with +05:30
  banner: string;
  venue: string;
  dressCode: string; // PLACEHOLDER until dress codes are confirmed
  swatches: string[];
  tint: string;
};

export const celebrations: Celebration[] = [
  {
    id: "chap-tilak",
    title: "Chap Tilak",
    line: "A warm welcome and the first blessings, with tilak, sweets and family.",
    dayLabel: "Mon, 8 Feb 2027",
    timeLabel: "8:00 AM",
    start: "2027-02-08T08:00:00+05:30",
    banner: "banners/01.svg",
    venue: "The Grand Bahubali Resort, Balotra",
    dressCode: "Dress code coming soon",
    swatches: ["#c1272d", "#e8a33d", "#fff4dc"],
    tint: "#e8a33d",
  },
  {
    id: "haldi",
    title: "Haldi",
    line: "Turmeric, marigolds and laughter. The family gathers to bless and brighten the day.",
    dayLabel: "Mon, 8 Feb 2027",
    timeLabel: "11:00 AM",
    start: "2027-02-08T11:00:00+05:30",
    banner: "banners/02.svg",
    venue: "The Grand Bahubali Resort, Balotra",
    dressCode: "Dress code coming soon",
    swatches: ["#f2c230", "#f7e08a", "#ffffff"],
    tint: "#f2c230",
  },
  {
    id: "mayra",
    title: "Mayra",
    line: "Gifts and blessings from the maternal family, given with love.",
    dayLabel: "Mon, 8 Feb 2027",
    timeLabel: "2:30 PM",
    start: "2027-02-08T14:30:00+05:30",
    banner: "banners/03.svg",
    venue: "The Grand Bahubali Resort, Balotra",
    dressCode: "Dress code coming soon",
    swatches: ["#9b1c31", "#d4a84b", "#f6e7c8"],
    tint: "#c2556b",
  },
  {
    id: "sangeet",
    title: "Sangeet Sandhya",
    line: "An evening of songs, dance and music. Bring your best moves.",
    dayLabel: "Mon, 8 Feb 2027",
    timeLabel: "7:00 PM",
    start: "2027-02-08T19:00:00+05:30",
    banner: "banners/04.svg",
    venue: "The Grand Bahubali Resort, Balotra",
    dressCode: "Dress code coming soon",
    swatches: ["#3b2a7a", "#d8a6ff", "#e7c35a"],
    tint: "#7a5bd1",
  },
  {
    id: "carnival",
    title: "Carnival",
    line: "Games, food and fun for everyone. A day to laugh together.",
    dayLabel: "Tue, 9 Feb 2027",
    timeLabel: "11:00 AM",
    start: "2027-02-09T11:00:00+05:30",
    banner: "banners/05.svg",
    venue: "The Grand Bahubali Resort, Balotra",
    dressCode: "Dress code coming soon",
    swatches: ["#ff7a59", "#2bb3a3", "#ffd23f"],
    tint: "#2bb3a3",
  },
  {
    id: "barat-swagat",
    title: "Barat Swagat",
    line: "A grand welcome for the barat, with music, dhol and joy.",
    dayLabel: "Tue, 9 Feb 2027",
    timeLabel: "6:30 PM",
    start: "2027-02-09T18:30:00+05:30",
    banner: "banners/06.svg",
    venue: "The Grand Bahubali Resort, Balotra",
    dressCode: "Dress code coming soon",
    swatches: ["#d9480f", "#f4b400", "#7a1f1f"],
    tint: "#e8732a",
  },
  {
    id: "reception",
    title: "Reception",
    line: "An evening of light and music, with a warm festive dinner.",
    dayLabel: "Tue, 9 Feb 2027",
    timeLabel: "7:30 PM",
    start: "2027-02-09T19:30:00+05:30",
    banner: "banners/07.svg",
    venue: "The Grand Bahubali Resort, Balotra",
    dressCode: "Dress code coming soon",
    swatches: ["#0f5c5c", "#e6c87a", "#f5efe0"],
    tint: "#3a9a9a",
  },
  {
    id: "phere",
    title: "Phere",
    line: "The sacred vows around the holy fire, with family and friends as witnesses.",
    dayLabel: "Wed, 10 Feb 2027",
    timeLabel: "10:30 AM",
    start: "2027-02-10T10:30:00+05:30",
    banner: "banners/08.svg",
    venue: "The Grand Bahubali Resort, Balotra",
    dressCode: "Dress code coming soon",
    swatches: ["#b3001b", "#f0c05a", "#fff8e7"],
    tint: "#d63a3a",
  },
];

/** The main ceremony used by the diya chapter, countdown and calendar. */
export const ceremony = {
  title: "Kaseesh & Vineet: Phere",
  start: "2027-02-10T10:30:00+05:30",
  // PLACEHOLDER: confirm the end time (assumed 2.5 hours)
  end: "2027-02-10T13:00:00+05:30",
  location: `${venue.name}, ${venue.city}`,
  details:
    "Phere of Kaseesh Bothra and Vineet Bohra. With love, the Bothra family.",
};

/** The five diya medallions, revealed one per lit diya. */
export const muhuratDetails = [
  { label: "Day", value: "Wed", note: "Wednesday" },
  { label: "Date", value: "10", note: "Tenth" },
  { label: "Month", value: "Feb", note: "February" },
  { label: "Year", value: "2027", note: "Vikram Samvat 2083" },
  { label: "Phere", value: "10:30", note: "in the morning, IST" },
];

export type StoryMoment = {
  title: string;
  copy: string;
  photos: { src: string; alt: string }[];
};

// PLACEHOLDER: every story moment and photo below
export const story: StoryMoment[] = [
  {
    title: "Moment one (placeholder)",
    copy: "A short line about where it all began. Replace with your own words.",
    photos: [{ src: "story/placeholder-1.svg", alt: "Placeholder photo one" }],
  },
  {
    title: "Moment two (placeholder)",
    copy: "A second memory: a first trip, a long call or a shared joke.",
    photos: [{ src: "story/placeholder-2.svg", alt: "Placeholder photo two" }],
  },
  {
    title: "Moment three (placeholder)",
    copy: "The day the families met. Replace with your own story.",
    photos: [{ src: "story/placeholder-3.svg", alt: "Placeholder photo three" }],
  },
  {
    title: "Moment four (placeholder)",
    copy: "And now, the beginning of forever. Replace with your own words.",
    photos: [{ src: "story/placeholder-4.svg", alt: "Placeholder photo four" }],
  },
];

export type Dish = { name: string; description: string };

// PLACEHOLDER: the menu. Jain vegetarian only, no onion, garlic or root vegetables.
export const thali: Dish[] = [
  { name: "Dish 1: Dal (placeholder)", description: "A warm, simple dal to begin." },
  { name: "Dish 2: Gatte ki sabzi (placeholder)", description: "Gram-flour dumplings in a curd gravy." },
  { name: "Dish 3: Ker sangri (placeholder)", description: "A desert classic, tangy and spiced." },
  { name: "Dish 4: Missi roti (placeholder)", description: "Soft gram-flour flatbread with ghee." },
  { name: "Dish 5: Jeera rice (placeholder)", description: "Fragrant rice with cumin." },
  { name: "Dish 6: Papad (placeholder)", description: "Crisp and roasted." },
  { name: "Dish 7: Mohanthal (placeholder)", description: "A rich gram-flour sweet with kesar." },
  { name: "Dish 8: Chaach (placeholder)", description: "Cool spiced buttermilk to finish." },
];

export const rsvp = {
  maxGuests: 6, // PLACEHOLDER: confirm the maximum seats per invite
  meals: [
    { id: "jain", label: "Jain (no onion, garlic or root vegetables)" },
    { id: "chauvihar", label: "Jain, served before sunset (chauvihar)" },
    { id: "no-pref", label: "No preference" },
  ],
};

export const credits = [
  "Invitation designed for the Bothra family.",
  "3D models, photographs and music are placeholders until the final assets arrive.",
];

/** Formspree / Getform / Apps Script endpoint. Empty → friendly "coming soon". */
export const FORM_ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (p: string) => `${BASE_PATH}/${p.replace(/^\//, "")}`;
