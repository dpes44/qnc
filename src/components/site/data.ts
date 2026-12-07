/**
 * Website content, taken from the "QCN DTA Proposal (2083-84)" deck.
 * Edit here to update the public site.
 */

export const CONTACT = {
  name: "Binay Shrestha",
  title: "Sales & Marketing Manager",
  phones: ["9813373237", "9861233975"],
  emails: ["binaystha077@gmail.com", "qubecinema2024@gmail.com"],
  company: "Qube Cinema Nepal Pvt. Ltd.",
};

export const REACH = [
  { value: "45+", label: "Cities" },
  { value: "75+", label: "Theatres connected" },
  { value: "100K+", label: "Footfall capacity per day" },
  { value: "3.5M+", label: "Footfall capacity per month" },
];

/** [name, screens, location, seats] */
type Row = [string, number, string, number];
export type Theatre = { name: string; screens: number; location: string; seats: number };
export type Chain = { id: string; name: string; theatres: Theatre[] };

const rows = (list: Row[]): Theatre[] =>
  list.map(([name, screens, location, seats]) => ({ name, screens, location, seats }));

export const NETWORK: Chain[] = [
  {
    id: "qfx",
    name: "QFX Cinemas",
    theatres: rows([
      ["QFX Civil Mall", 3, "Sundhara", 1043],
      ["QFX Durbar", 2, "Durbar Marg, Kathmandu", 104],
      ["QFX Rising Mall", 2, "Kamaladi, Kathmandu", 311],
      ["QFX Chhaya Center", 3, "Thamel", 372],
      ["QFX City Square Mall", 3, "Samakhusi", 500],
      ["QFX Guna Cinema", 8, "Gwarko, Lalitpur", 1415],
      ["QFX Labim Mall", 3, "Pulchowk, Lalitpur", 545],
      ["QFX Bhatbhateni Bhaktapur", 3, "Bhaktapur", 702],
      ["QFX Skyline Mall", 3, "Birgunj", 382],
      ["QFX CG Landmark Mall", 2, "Bharatpur", 362],
      ["QFX Jalma Cinema", 3, "Narayanghat", 768],
      ["QFX Trade Mall", 2, "Pokhara", 574],
      ["QFX Central Plaza", 2, "Itahari", 268],
      ["QFX One Stop", 2, "Birtamode, Jhapa", 271],
      ["QFX Bhatbhateni Butwal", 2, "Butwal", 372],
      ["QFX Bageshwori Cinema", 2, "Nepalgunj", 675],
      ["QFX Apex", 2, "Damauli", 360],
    ]),
  },
  {
    id: "ini",
    name: "iNi Cinemas",
    theatres: rows([
      ["iNi Cinema", 2, "New Baneshwor", 387],
      ["iNi Cinema - Bishwojyoti", 2, "Jamal", 290],
      ["iNi Cinema", 2, "Gongabu, Lotse", 480],
      ["iNi KSR", 2, "Simara Business Center, Simara", 317],
      ["iNi Devchuli Multiplex", 1, "Devchuli, Nawalparasi", 292],
      ["iNi BBSM", 2, "Bhairahawa", 396],
      ["iNi Qbox", 2, "City Center, Butwal", 392],
    ]),
  },
  {
    id: "other",
    name: "Non-QFX Cinemas",
    theatres: rows([
      ["KL Tower", 3, "Chabahil, Kathmandu", 620],
      ["One Cinema", 3, "New Baneshwor (Eyeplex Mall)", 480],
      ["One Cinema", 2, "Kalimati, Kathmandu", 281],
      ["Jaya Nepal Cinema", 1, "Hattisar", 380],
      ["Big Movies", 3, "Kamalpokhari", 887],
      ["Ranjana Cineplex", 3, "Ranjana Complex, New Road", 533],
      ["Infinity Cinema", 2, "Gongabu, Kathmandu", 335],
      ["BSR Movies", 2, "Gongabu", 372],
      ["Astanarayan Cinema", 4, "Bypass, Kathmandu", 1900],
      ["CK Cinema", 2, "Anupam Mall, Sitapaila", 391],
      ["Kirtipur Cineplex", 2, "Panga, Kirtipur", 365],
      ["DM Cinema", 1, "Satungal", 250],
      ["Bamel Cinema", 1, "Pulbazar, Banepa", 350],
      ["RS Cinema", 1, "Bardibas-01, Mahottari", 270],
      ["Girija Cinema", 1, "Kadam Chowk, Janakpur", 850],
      ["A-mex Cinema", 2, "Birgunj, Parsa", 400],
      ["Mango Cinema", 1, "Parsa, Chitwan", 350],
      ["Indradev Cinema", 1, "Narayanghat, Chitwan", 800],
      ["NS Cinema", 2, "Hetauda", 450],
      ["OMAX Cinema", 1, "Parijat Marga, Hetauda", 270],
      ["Barahi Cinema", 3, "Tersapatti Road, Pokhara", 1400],
      ["Mid Town Cinemas", 2, "Pokhara", 350],
      ["Event Cinema", 1, "Gole Complex, Lalbandi", 350],
      ["Carnival Cinema", 1, "Lahan, Sarlahi", 150],
      ["Magic Cinema", 1, "Ramdhuni, Jhumka, Sunsari", 225],
      ["Friends Cinema", 1, "Dharan", 220],
      ["Elite Cinema", 1, "Itahari, Sunsari", 350],
      ["Central Multiplex", 2, "Biratnagar", 464],
      ["Arun Cinema", 1, "Rani, Biratnagar", 225],
      ["Himalayan Takij", 1, "Biratnagar-07, Morang", 1100],
      ["Birat Cinema", 2, "Biratchowk, Morang", 420],
      ["D-Max Cinema", 2, "Damak, Jhapa", 525],
      ["Pathivara Cinema", 2, "Birtamode, Jhapa", 585],
      ["KDBL Cinema", 1, "Dhankuta", 200],
      ["Friends Cinema", 1, "Ilam", 240],
      ["GFS Cinema", 1, "Khandbari, Sankhuwasabha", 143],
      ["Krishnaraj Cinema", 1, "Bhadrapur, Jhapa", 500],
      ["Everest Cinema", 1, "Barhadashi-3, Rajgadh, Jhapa", 300],
      ["Ganapati Cinema", 1, "Film Hall Chowk, Kawasoti", 350],
      ["Padmashree Cinema", 1, "Siddharthanagar, Bhairahawa", 1000],
      ["Milan Cinema", 1, "Milan Chowk, Butwal", 1100],
      ["Friends Cinema", 1, "Butwal", 220],
      ["Osis Cinema", 1, "Banganga, Kapilvastu", 250],
      ["VFX Cinema", 2, "Ghorahi, Dang", 700],
      ["Cineroyal", 3, "Nepalgunj, Banke", 560],
      ["Laxmi Chalchitra Mandir", 1, "Birendranagar, Surkhet", 320],
      ["STC Cinema", 1, "Dhangadhi, Kailali", 350],
      ["SK Cinema", 1, "Pahalwanpur, Kailali", 300],
      ["Shiwalaya Cineplex", 1, "Battar Bazar, Nuwakot", 225],
      ["Annapurna Cinema", 1, "Lamjung", 250],
      ["QMX Cinema", 2, "Tulsipur, Dang", 221],
      ["Bhimeshwor Movies", 1, "Gajuri, Dhading", 114],
      ["Puspa Tara Cinema", 1, "Mahendranagar", 187],
    ]),
  },
];

export const chainTotals = (c: Chain) => ({
  theatres: c.theatres.length,
  screens: c.theatres.reduce((n, t) => n + t.screens, 0),
  seats: c.theatres.reduce((n, t) => n + t.seats, 0),
});

/** Cities on the network map, [name, latitude, longitude]. */
export const CITIES: [string, number, number][] = [
  ["Mahendranagar", 28.96, 80.18],
  ["Dhangadhi", 28.7, 80.59],
  ["Surkhet", 28.6, 81.63],
  ["Nepalgunj", 28.05, 81.62],
  ["Dang", 28.04, 82.49],
  ["Kapilvastu", 27.55, 83.05],
  ["Bhairahawa", 27.5, 83.45],
  ["Butwal", 27.7, 83.45],
  ["Pokhara", 28.21, 83.99],
  ["Lamjung", 28.23, 84.38],
  ["Damauli", 27.97, 84.27],
  ["Kawasoti", 27.64, 84.12],
  ["Narayanghat", 27.7, 84.43],
  ["Hetauda", 27.43, 85.03],
  ["Birgunj", 27.01, 84.88],
  ["Nuwakot", 27.9, 85.15],
  ["Dhading", 27.8, 84.95],
  ["Kathmandu", 27.71, 85.32],
  ["Banepa", 27.63, 85.52],
  ["Bardibas", 27.0, 85.9],
  ["Janakpur", 26.73, 85.92],
  ["Lahan", 26.72, 86.48],
  ["Itahari", 26.66, 87.28],
  ["Biratnagar", 26.45, 87.27],
  ["Dharan", 26.81, 87.28],
  ["Dhankuta", 26.98, 87.32],
  ["Khandbari", 27.37, 87.2],
  ["Ilam", 26.91, 87.93],
  ["Damak", 26.66, 87.7],
  ["Birtamode", 26.64, 87.99],
  ["Bhadrapur", 26.54, 88.09],
];

/** Bounds of public/brand/nepal-map.png, used to place the city dots. */
export const MAP_BOUNDS = { west: 80.06, east: 88.2, south: 26.35, north: 30.45 };

/** Relative footfall by Nepali month (the busiest months = 100), read off the proposal's chart. */
export const FOOTFALL_BY_MONTH = [
  { month: "Baisakh", en: "Apr/May", value: 84, note: "New Year" },
  { month: "Jestha", en: "May/Jun", value: 60 },
  { month: "Ashar", en: "Jun/Jul", value: 51 },
  { month: "Shrawan", en: "Jul/Aug", value: 65 },
  { month: "Bhadra", en: "Aug/Sep", value: 71, note: "More holidays" },
  { month: "Ashoj", en: "Sep/Oct", value: 100, note: "Festival" },
  { month: "Kartik", en: "Oct/Nov", value: 100, note: "Festival" },
  { month: "Mangsir", en: "Nov/Dec", value: 68 },
  { month: "Poush", en: "Dec/Jan", value: 79, note: "Winter holidays" },
  { month: "Magh", en: "Jan/Feb", value: 79, note: "Winter holidays" },
  { month: "Falgun", en: "Feb/Mar", value: 73 },
  { month: "Chaitra", en: "Mar/Apr", value: 72 },
];

/** % of cinemagoer footfall delivered by day, on regular movies. */
export const FOOTFALL_BY_DAY = [
  { day: "Sun", value: 55 },
  { day: "Mon", value: 40 },
  { day: "Tue", value: 45 },
  { day: "Wed", value: 50 },
  { day: "Thu", value: 40 },
  { day: "Fri", value: 70 },
  { day: "Sat", value: 80 },
];

/** Age profile of people who went to the cinema in the last 12 months. Colours validated for colour-blind safety. */
export const AUDIENCE_BY_AGE = [
  { label: "7–15", value: 11, color: "#2f6fc0" },
  { label: "16–36", value: 44, color: "#36a9dc" },
  { label: "37–54", value: 29, color: "#e8900c" },
  { label: "55+", value: 16, color: "#8a63c4" },
];
