/* =====================================================================
   core.js  –  LOADED ON EVERY PAGE (first)
   Basic helpers, storage, app data (state) and small utilities.
   Other files depend on everything defined here.
   ===================================================================== */

/* ---------- 1. Basic helpers ---------- */

// Shortcut for document.getElementById
const $ = (id) => document.getElementById(id);

// Escape text so it is safe to put inside HTML
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );

/* ---------- 2. Storage (localStorage + memory backup) ---------- */

const mem = {};

// ld = load (key, default value)
const ld = (k, d) => {
  try {
    const v = localStorage.getItem(k);
    if (v) return JSON.parse(v);
  } catch (e) {}
  return k in mem ? mem[k] : d;
};

// sv = save (key, value)
const sv = (k, v) => {
  mem[k] = v;
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
};

/* ---------- 3. Constants & app state ---------- */

// Unique id generator
const uid = () => Date.now() * 1000 + Math.floor(Math.random() * 1000);

// Current page name (from <body data-page="...">)
const PG = document.body.dataset.page;

// Page registry: every page file adds its start function here,
// e.g. PAGES.listings = function () { ... }   (main.js runs it)
const PAGES = {};

// Vehicle types (used in filters and the vehicle form)
const TY = [
  "Luxury sedan",
  "Grand tourer",
  "Sports coupe",
  "SUV",
  "Compact sedan",
  "Van",
];

// Car brands for the dropdown (name -> logo file in images/brands/)
const BRANDS = {
  Abarth: "Abarth-logo.png",
  "Alfa Romeo": "Alfa Romeo-logo.png",
  "Aston Martin": "Aston Martin-logo.png",
  Audi: "Audi-logo.png",
  Bentley: "bentally-logo.png",
  BMW: "bmw-logo.png",
  Bugatti: "Bugatti-logo.png",
  Cadillac: "Cadillac-logo.png",
  Chevrolet: "Chevrolet-logo.png",
  Dodge: "Dodge-logo.png",
  Ferrari: "Ferrari-logo.png",
  Ford: "Ford-logo.png",
  Jaguar: "Jaguar-logo.png",
  Lamborghini: "Lamborghini-logo.png",
  Lexus: "Lexus-logo.png",
  Maserati: "Maserati-logo.png",
  McLaren: "McLaren-logo.png",
  "Mercedes-Benz": "mercides-logo.png",
  "Mercedes-AMG": "mercides-logo.png",
  "Mercedes-Maybach": "mercides-logo.png",
  "Land Rover": "Range Rover-logo.png",
  Nissan: "Nissan-logo.png",
  Porsche: "porsche-logo.png",
  Tesla: "Tesla-logo.png",
  "Range Rover": "Range Rover-logo.png",
  "Rolls-Royce": "RollsRoyce-logo.png",
  Toyota: "Toyota-logo.png",
};
const DRIVES = ["FWD", "RWD", "AWD / 4x4"];
const FUELS = ["Petrol", "Diesel", "Hybrid", "Electric"];

// "Mercedes-Benz S-Class" -> "mercedes-benz-s-class" (used for image file names)
const slug = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Extra price per day when the customer wants a driver (change the number here)
const DRIVER_FEE = 80;

// Group a detailed type ("Compact luxury SUV") into one of the TY filter groups
const category = (t = "") =>
  TY.includes(t)
    ? t
    : /suv|pickup|truck/i.test(t)
      ? "SUV"
      : /van/i.test(t)
        ? "Van"
        : /grand tourer/i.test(t)
          ? "Grand tourer"
          : /sports|supercar/i.test(t)
            ? "Sports coupe"
            : /compact|midsize/i.test(t)
              ? "Compact sedan"
              : "Luxury sedan";

// img may be one path or a list: the first is the main photo, the rest the gallery
const photos = (v) => {
  if (!Array.isArray(v.img)) return v;
  const [main = "", ...more] = v.img;
  return { ...v, img: main, imgs: [...more, ...(v.imgs || [])] };
};

// Build a default (approved) vehicle:
//   mk(id, name, type, price per day, seats, description, { details })
// Details (all optional): brand, img, hp, top (km/h), trans, drive, fuel, bags, gen, body
const mk = (id, name, type, price, seats, desc, x = {}) =>
  photos({
    id,
    name,
    type,
    price,
    seats,
    desc,
    st: "approved",
    by: "admin",
    img: "images/cars/" + slug(name) + ".png",
    ...x,
  });

// U = users   (default: one admin account)
let U = ld("rv4u", [
  {
    id: 1,
    name: "admin",
    email: "admin@rovanta.demo",
    phone: "",
    pw: "admin123",
    role: "admin",
  },
]);

// L = listings (vehicles)   (default: the cars listed in DEFAULT_L below)
const DEFAULT_L = [
  // One block per car. To change a car, edit its numbers / text below.
  // mk(id, name, type, price per day, seats, description, { details })
  // Photo: put the file in images/cars/ and set img (or paste a link). Add imgs: [..] for a gallery.
  mk(
    1,
    "Mercedes-Benz CLA 250",
    "Compact luxury sedan",
    120,
    5,
    "Sleek compact luxury sedan with a turbocharged engine and an upscale cabin.",
    {
      brand: "Mercedes-Benz",
      img: [
        "images/cars/mercedes-benz-cla-250-1.jpg",
        "images/cars/mercedes-benz-cla-250-2.jpg",
        "images/cars/mercedes-benz-cla-250-3.jpg",
        "images/cars/mercedes-benz-cla-250-4.jpg",
        "images/cars/mercedes-benz-cla-250-5.jpg",
        "images/cars/mercedes-benz-cla-250-6.jpg",
      ],
      hp: 221,
      top: 250,
      trans: "Automatic",
      drive: "FWD / AWD",
      fuel: "Petrol",
      bags: 3,
      gen: "C118 · 2019–2025",
    },
  ),

  mk(
    2,
    "BMW 7 Series 740i",
    "Full-size luxury sedan",
    240,
    5,
    "Flagship BMW sedan focused on rear-seat comfort, technology and smooth six-cylinder power.",
    {
      brand: "BMW",
      img: [
        "images/cars/bmw-7-series-740i-1.jpg",
        "images/cars/bmw-7-series-740i-2.jpg",
        "images/cars/bmw-7-series-740i-3.jpg",
        "images/cars/bmw-7-series-740i-4.jpg",
        "images/cars/bmw-7-series-740i-5.jpg",
        "images/cars/bmw-7-series-740i-6.jpg",
      ],
      hp: 375,
      top: 250,
      trans: "Automatic",
      drive: "RWD / AWD",
      fuel: "Petrol",
      bags: 3,
      gen: "G70 · 2022–present",
    },
  ),

  mk(
    3,
    "Bentley Continental GT V8",
    "Grand tourer",
    420,
    4,
    "Hand-finished 2+2 grand tourer with a twin-turbocharged V8 and all-wheel drive.",
    {
      brand: "Bentley",
      img: [
        "images/cars/bentley-continental-gt-v8-1.jpg",
        "images/cars/bentley-continental-gt-v8-2.jpg",
        "images/cars/bentley-continental-gt-v8-3.jpg",
        "images/cars/bentley-continental-gt-v8-4.jpg",
        "images/cars/bentley-continental-gt-v8-5.jpg",
        "images/cars/bentley-continental-gt-v8-6.jpg",
      ],
      hp: 542,
      top: 318,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 2,
      gen: "Third generation · 2018–2024",
    },
  ),

  mk(
    4,
    "Porsche 911 Carrera",
    "Sports coupe",
    380,
    4,
    "Rear-engined sports car with precise handling; rear seats are compact and best for short trips.",
    {
      brand: "Porsche",
      img: [
        "images/cars/porsche-911-carrera-1.jpg",
        "images/cars/porsche-911-carrera-2.jpg",
        "images/cars/porsche-911-carrera-3.jpg",
      ],
      hp: 388,
      top: 295,
      trans: "Automatic / Manual",
      drive: "RWD",
      fuel: "Petrol",
      bags: 2,
      gen: "992 · 2019–present",
    },
  ),

  mk(
    5,
    "Toyota Fortuner 2.8 Diesel",
    "SUV",
    95,
    7,
    "Body-on-frame seven-seat SUV with a turbo-diesel engine and available four-wheel drive.",
    {
      brand: "Toyota",
      img: [
        "images/cars/toyota-fortuner-2-8-diesel-1.jpg",
        "images/cars/toyota-fortuner-2-8-diesel-2.jpg",
        "images/cars/toyota-fortuner-2-8-diesel-3.jpg",
      ],
      hp: 201,
      top: 180,
      trans: "Automatic",
      drive: "RWD / 4WD",
      fuel: "Diesel",
      bags: 4,
      gen: "AN160 · 2015–present",
    },
  ),

  mk(
    6,
    "Toyota Corolla 2.0",
    "Compact sedan",
    45,
    5,
    "Practical compact sedan with a naturally aspirated petrol engine and front-wheel drive.",
    {
      brand: "Toyota",
      img: [
        "images/cars/toyota-corolla-2-0-1.jpg",
        "images/cars/toyota-corolla-2-0-2.jpg",
        "images/cars/toyota-corolla-2-0-3.jpg",
      ],
      hp: 169,
      top: 180,
      trans: "CVT / Manual",
      drive: "FWD",
      fuel: "Petrol",
      bags: 3,
      gen: "E210 · 2019–present",
    },
  ),

  mk(
    7,
    "Rolls-Royce Ghost",
    "Ultra-luxury sedan",
    650,
    5,
    "Quiet, meticulously finished luxury sedan with a twin-turbocharged V12 and all-wheel drive.",
    {
      brand: "Rolls-Royce",
      img: [
        "images/cars/rolls-royce-ghost-1.jpg",
        "images/cars/rolls-royce-ghost-2.jpg",
        "images/cars/rolls-royce-ghost-3.jpg",
        "images/cars/rolls-royce-ghost-4.jpg",
        "images/cars/rolls-royce-ghost-5.jpg",
        "images/cars/rolls-royce-ghost-6.jpg",
      ],
      hp: 563,
      top: 250,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 3,
      gen: "Second generation · 2020–present",
    },
  ),

  mk(
    8,
    "Audi A6 55 TFSI",
    "Executive luxury sedan",
    180,
    5,
    "Technology-focused executive sedan with a turbocharged V6; quattro all-wheel drive is trim-dependent.",
    {
      brand: "Audi",
      img: [
        "images/cars/audi-a6-55-tfsi-1.jpg",
        "images/cars/audi-a6-55-tfsi-2.jpg",
        "images/cars/audi-a6-55-tfsi-3.jpg",
      ],
      hp: 335,
      top: 250,
      trans: "Automatic",
      drive: "FWD / AWD",
      fuel: "Petrol",
      bags: 3,
      gen: "C8 · 2018–present",
    },
  ),

  mk(
    9,
    "Audi Q7 55 TFSI",
    "Luxury SUV",
    200,
    7,
    "Three-row luxury SUV with a turbocharged V6 and quattro all-wheel drive.",
    {
      brand: "Audi",
      img: [
        "images/cars/audi-q7-55-tfsi-1.jpg",
        "images/cars/audi-q7-55-tfsi-2.jpg",
        "images/cars/audi-q7-55-tfsi-3.jpg",
        "images/cars/audi-q7-55-tfsi-4.jpg",
        "images/cars/audi-q7-55-tfsi-5.jpg",
        "images/cars/audi-q7-55-tfsi-6.jpg",
      ],
      hp: 335,
      top: 250,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 5,
      gen: "4M · 2015–present",
    },
  ),

  mk(
    10,
    "Audi R8 V10",
    "Supercar coupe",
    520,
    2,
    "Mid-engine naturally aspirated V10 supercar; quattro or rear-wheel drive depends on version.",
    {
      brand: "Audi",
      img: [
        "images/cars/audi-r8-v10-1.jpg",
        "images/cars/audi-r8-v10-2.jpg",
        "images/cars/audi-r8-v10-3.jpg",
        "images/cars/audi-r8-v10-4.jpg",
        "images/cars/audi-r8-v10-5.jpg",
        "images/cars/audi-r8-v10-6.jpg",
      ],
      hp: 562,
      top: 330,
      trans: "Automatic",
      drive: "AWD / RWD",
      fuel: "Petrol",
      bags: 1,
      gen: "Type 4S · 2015–2023",
    },
  ),

  mk(
    11,
    "Audi RS 6 Avant",
    "Performance estate",
    420,
    5,
    "High-performance estate combining a twin-turbo V8, quattro traction and generous cargo space.",
    {
      brand: "Audi",
      img: [
        "images/cars/audi-rs6-avant-1.jpg",
        "images/cars/audi-rs6-avant-2.jpg",
        "images/cars/audi-rs6-avant-3.jpg",
      ],
      hp: 591,
      top: 305,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 5,
      gen: "C8 · 2020–2023 (standard version)",
    },
  ),

  mk(
    12,
    "Lamborghini Huracán EVO",
    "Supercar coupe",
    800,
    2,
    "Naturally aspirated V10 supercar with sharp responses and available rear-wheel or all-wheel drive.",
    {
      brand: "Lamborghini",
      img: [
        "images/cars/lamborghini-huracan-evo-1.jpg",
        "images/cars/lamborghini-huracan-evo-2.jpg",
        "images/cars/lamborghini-huracan-evo-3.jpg",
        "images/cars/lamborghini-huracan-evo-4.jpg",
        "images/cars/lamborghini-huracan-evo-5.jpg",
        "images/cars/lamborghini-huracan-evo-6.jpg",
      ],
      hp: 631,
      top: 325,
      trans: "Automatic",
      drive: "AWD / RWD",
      fuel: "Petrol",
      bags: 1,
      gen: "Huracán EVO · 2019–2023",
    },
  ),

  mk(
    13,
    "Lamborghini Urus",
    "Performance SUV",
    700,
    5,
    "High-performance luxury SUV powered by a twin-turbocharged V8 with all-wheel drive.",
    {
      brand: "Lamborghini",
      img: [
        "images/cars/lamborghini-urus-1.jpg",
        "images/cars/lamborghini-urus-2.jpg",
        "images/cars/lamborghini-urus-3.jpg",
        "images/cars/lamborghini-urus-4.jpg",
      ],
      hp: 641,
      top: 305,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 4,
      gen: "First generation · 2018–2022 (original Urus)",
    },
  ),

  mk(
    14,
    "Lamborghini Aventador SVJ",
    "Supercar coupe",
    1100,
    2,
    "Limited-production V12 supercar engineered for extreme performance and track-focused aerodynamics.",
    {
      brand: "Lamborghini",
      img: [
        "images/cars/lamborghini-aventador-svj-1.jpg",
        "images/cars/lamborghini-aventador-svj-2.jpg",
        "images/cars/lamborghini-aventador-svj-3.jpg",
        "images/cars/lamborghini-aventador-svj-4.jpg",
        "images/cars/lamborghini-aventador-svj-5.jpg",
        "images/cars/lamborghini-aventador-svj-6.jpg",
      ],
      hp: 759,
      top: 350,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 1,
      gen: "Aventador SVJ · 2018–2022",
    },
  ),

  mk(
    15,
    "Ferrari Roma",
    "Grand tourer",
    750,
    4,
    "Front-mid-engine 2+2 grand tourer with a twin-turbocharged V8 and rear-wheel drive.",
    {
      brand: "Ferrari",
      img: [
        "images/cars/ferrari-roma-1.jpg",
        "images/cars/ferrari-roma-2.jpg",
        "images/cars/ferrari-roma-3.jpg",
        "images/cars/ferrari-roma-4.jpg",
        "images/cars/ferrari-roma-5.jpg",
        "images/cars/ferrari-roma-6.jpg",
      ],
      hp: 612,
      top: 320,
      trans: "Automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 2,
      gen: "Roma · 2020–2023",
    },
  ),

  mk(
    16,
    "Ferrari F8 Tributo",
    "Supercar coupe",
    950,
    2,
    "Mid-engine twin-turbocharged V8 supercar with rear-wheel drive and rapid dual-clutch shifts.",
    {
      brand: "Ferrari",
      img: [
        "images/cars/ferrari-f8-tributo-1.jpg",
        "images/cars/ferrari-f8-tributo-2.jpg",
        "images/cars/ferrari-f8-tributo-3.jpg",
        "images/cars/ferrari-f8-tributo-4.jpg",
        "images/cars/ferrari-f8-tributo-5.jpg",
      ],
      hp: 710,
      top: 340,
      trans: "Automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 1,
      gen: "F8 Tributo · 2019–2023",
    },
  ),

  mk(
    17,
    "Ferrari 812 Superfast",
    "Grand tourer",
    1000,
    2,
    "Front-engine, naturally aspirated V12 grand tourer with rear-wheel drive.",
    {
      brand: "Ferrari",
      img: [
        "images/cars/ferrari-812-superfast-1.jpg",
        "images/cars/ferrari-812-superfast-2.jpg",
        "images/cars/ferrari-812-superfast-3.jpg",
        "images/cars/ferrari-812-superfast-4.jpg",
        "images/cars/ferrari-812-superfast-5.jpg",
      ],
      hp: 789,
      top: 340,
      trans: "Automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 1,
      gen: "812 Superfast · 2017–2022",
    },
  ),

  mk(
    18,
    "McLaren 720S",
    "Supercar coupe",
    950,
    2,
    "Lightweight mid-engine supercar with a twin-turbocharged V8 and rear-wheel drive.",
    {
      brand: "McLaren",
      img: [
        "images/cars/mclaren-720s-1.jpg",
        "images/cars/mclaren-720s-2.jpg",
        "images/cars/mclaren-720s-3.jpg",
        "images/cars/mclaren-720s-4.jpg",
        "images/cars/mclaren-720s-5.jpg",
        "images/cars/mclaren-720s-6.jpg",
      ],
      hp: 710,
      top: 341,
      trans: "Automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 1,
      gen: "720S · 2017–2023",
    },
  ),

  mk(
    19,
    "McLaren GT",
    "Grand tourer",
    700,
    2,
    "Mid-engine grand tourer with a twin-turbo V8 and more luggage capacity than a typical supercar.",
    {
      brand: "McLaren",
      img: [
        "images/cars/mclaren-gt-1.jpg",
        "images/cars/mclaren-gt-2.jpg",
        "images/cars/mclaren-gt-3.jpg",
        "images/cars/mclaren-gt-4.jpg",
        "images/cars/mclaren-gt-5.jpg",
        "images/cars/mclaren-gt-6.jpg",
      ],
      hp: 612,
      top: 326,
      trans: "Automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 3,
      gen: "GT · 2019–2023",
    },
  ),

  mk(
    20,
    "McLaren Artura",
    "Hybrid supercar",
    900,
    2,
    "Plug-in hybrid supercar pairing a twin-turbo V6 with an electric motor and rear-wheel drive.",
    {
      brand: "McLaren",
      img: [
        "images/cars/mclaren-artura-1.jpg",
        "images/cars/mclaren-artura-2.jpg",
        "images/cars/mclaren-artura-3.jpg",
        "images/cars/mclaren-artura-4.jpg",
        "images/cars/mclaren-artura-5.jpg",
        "images/cars/mclaren-artura-6.jpg",
      ],
      hp: 671,
      top: 330,
      trans: "Automatic",
      drive: "RWD",
      fuel: "Plug-in hybrid",
      bags: 1,
      gen: "Artura · 2022–present",
    },
  ),

  mk(
    21,
    "Aston Martin DB11 V8",
    "Grand tourer",
    550,
    4,
    "British 2+2 grand tourer with a twin-turbocharged V8 and rear-wheel drive.",
    {
      brand: "Aston Martin",
      img: [
        "images/cars/aston-martin-db11-v8-1.jpg",
        "images/cars/aston-martin-db11-v8-2.jpg",
        "images/cars/aston-martin-db11-v8-3.jpg",
        "images/cars/aston-martin-db11-v8-4.jpg",
        "images/cars/aston-martin-db11-v8-5.jpg",
      ],
      hp: 503,
      top: 300,
      trans: "Automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 2,
      gen: "DB11 · 2016–2023 (V8)",
    },
  ),

  mk(
    22,
    "Aston Martin Vantage V8",
    "Sports coupe",
    600,
    2,
    "Front-engine, rear-wheel-drive sports coupe with a twin-turbocharged V8.",
    {
      brand: "Aston Martin",
      img: [
        "images/cars/aston-martin-vantage-v8-1.jpg",
        "images/cars/aston-martin-vantage-v8-2.jpg",
        "images/cars/aston-martin-vantage-v8-3.jpg",
        "images/cars/aston-martin-vantage-v8-4.jpg",
        "images/cars/aston-martin-vantage-v8-5.jpg",
        "images/cars/aston-martin-vantage-v8-6.jpg",
      ],
      hp: 503,
      top: 314,
      trans: "Automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 1,
      gen: "Second generation · 2018–2023",
    },
  ),

  mk(
    23,
    "Aston Martin DBX V8",
    "Luxury SUV",
    650,
    5,
    "Performance-oriented luxury SUV with a twin-turbocharged V8 and all-wheel drive.",
    {
      brand: "Aston Martin",
      img: [
        "images/cars/aston-martin-dbx-v8-1.jpg",
        "images/cars/aston-martin-dbx-v8-2.jpg",
        "images/cars/aston-martin-dbx-v8-3.jpg",
        "images/cars/aston-martin-dbx-v8-4.jpg",
        "images/cars/aston-martin-dbx-v8-5.jpg",
        "images/cars/aston-martin-dbx-v8-6.jpg",
      ],
      hp: 542,
      top: 291,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 4,
      gen: "DBX · 2020–present (V8)",
    },
  ),

  mk(
    24,
    "Bentley Bentayga V8",
    "Luxury SUV",
    550,
    5,
    "Handcrafted luxury SUV with a twin-turbocharged V8; seating configuration varies by specification.",
    {
      brand: "Bentley",
      img: [
        "images/cars/bentley-bentayga-v8-1.jpg",
        "images/cars/bentley-bentayga-v8-2.jpg",
        "images/cars/bentley-bentayga-v8-3.jpg",
        "images/cars/bentley-bentayga-v8-4.jpg",
        "images/cars/bentley-bentayga-v8-5.jpg",
      ],
      hp: 542,
      top: 290,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 5,
      gen: "First generation · 2016–present (V8)",
    },
  ),

  mk(
    25,
    "Bentley Flying Spur V8",
    "Luxury sedan",
    600,
    5,
    "Four-door luxury grand tourer with a twin-turbo V8 and all-wheel drive.",
    {
      brand: "Bentley",
      img: [
        "images/cars/bentley-flying-spur-v8-1.jpg",
        "images/cars/bentley-flying-spur-v8-2.jpg",
        "images/cars/bentley-flying-spur-v8-3.jpg",
        "images/cars/bentley-flying-spur-v8-4.jpg",
        "images/cars/bentley-flying-spur-v8-5.jpg",
        "images/cars/bentley-flying-spur-v8-6.jpg",
      ],
      hp: 542,
      top: 318,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 4,
      gen: "Third generation · 2019–present (V8)",
    },
  ),

  mk(
    26,
    "Rolls-Royce Cullinan",
    "Ultra-luxury SUV",
    800,
    5,
    "Full-size ultra-luxury SUV with a twin-turbocharged V12 and all-wheel drive.",
    {
      brand: "Rolls-Royce",
      img: [
        "images/cars/rolls-royce-cullinan-1.jpg",
        "images/cars/rolls-royce-cullinan-2.jpg",
        "images/cars/rolls-royce-cullinan-3.jpg",
        "images/cars/rolls-royce-cullinan-4.jpg",
        "images/cars/rolls-royce-cullinan-5.jpg",
        "images/cars/rolls-royce-cullinan-6.jpg",
      ],
      hp: 563,
      top: 250,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 5,
      gen: "Cullinan · 2018–present",
    },
  ),

  mk(
    27,
    "Rolls-Royce Phantom",
    "Ultra-luxury sedan",
    1000,
    5,
    "Flagship chauffeur-focused sedan with a twin-turbocharged V12 and rear-wheel drive.",
    {
      brand: "Rolls-Royce",
      img: [
        "images/cars/rolls-royce-phantom-1.jpg",
        "images/cars/rolls-royce-phantom-2.jpg",
        "images/cars/rolls-royce-phantom-3.jpg",
        "images/cars/rolls-royce-phantom-4.jpg",
        "images/cars/rolls-royce-phantom-5.jpg",
        "images/cars/rolls-royce-phantom-6.jpg",
      ],
      hp: 563,
      top: 250,
      trans: "Automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 4,
      gen: "Phantom VIII · 2017–present",
    },
  ),

  mk(
    28,
    "Mercedes-AMG G 63",
    "Performance SUV",
    650,
    5,
    "Iconic off-road SUV with a hand-built twin-turbo V8, permanent all-wheel drive and low-range gearing.",
    {
      brand: "Mercedes-AMG",
      img: [
        "images/cars/mercedes-amg-g-63-1.jpg",
        "images/cars/mercedes-amg-g-63-2.jpg",
        "images/cars/mercedes-amg-g-63-3.jpg",
        "images/cars/mercedes-amg-g-63-4.jpg",
        "images/cars/mercedes-amg-g-63-5.jpg",
        "images/cars/mercedes-amg-g-63-6.jpg",
      ],
      hp: 577,
      top: 220,
      trans: "Automatic",
      drive: "AWD / 4WD",
      fuel: "Petrol",
      bags: 4,
      gen: "W463A · 2018–2024",
    },
  ),

  mk(
    29,
    "Mercedes-Benz E-Class E 450",
    "Executive luxury sedan",
    190,
    5,
    "Comfortable executive sedan with a turbocharged inline-six and mild-hybrid assistance; drivetrain varies by market.",
    {
      brand: "Mercedes-Benz",
      img: [
        "images/cars/mercedes-benz-e-class-e450-1.jpg",
        "images/cars/mercedes-benz-e-class-e450-2.jpg",
        "images/cars/mercedes-benz-e-class-e450-3.jpg",
        "images/cars/mercedes-benz-e-class-e450-4.jpg",
        "images/cars/mercedes-benz-e-class-e450-5.jpg",
      ],
      hp: 362,
      top: 250,
      trans: "Automatic",
      drive: "RWD / AWD",
      fuel: "Petrol mild-hybrid",
      bags: 3,
      gen: "W213 · 2016–2023 (E 450)",
    },
  ),

  mk(
    30,
    "Mercedes-AMG GT S",
    "Sports coupe",
    500,
    2,
    "Front-mid-engine sports coupe with a handcrafted twin-turbo V8 and rear-wheel drive.",
    {
      brand: "Mercedes-AMG",
      img: [
        "images/cars/mercedes-amg-gt-s-1.jpg",
        "images/cars/mercedes-amg-gt-s-2.jpg",
        "images/cars/mercedes-amg-gt-s-3.jpg",
        "images/cars/mercedes-amg-gt-s-4.jpg",
        "images/cars/mercedes-amg-gt-s-5.jpg",
        "images/cars/mercedes-amg-gt-s-6.jpg",
      ],
      hp: 515,
      top: 310,
      trans: "Automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 1,
      gen: "C190 · 2015–2021 (GT S)",
    },
  ),

  mk(
    31,
    "Mercedes-Maybach S 680",
    "Ultra-luxury sedan",
    700,
    5,
    "Long-wheelbase luxury sedan with a twin-turbo V12, mild-hybrid assistance and lavish rear seating.",
    {
      brand: "Mercedes-Maybach",
      img: [
        "images/cars/mercedes-maybach-s-580-1.jpg",
        "images/cars/mercedes-maybach-s-580-2.jpg",
        "images/cars/mercedes-maybach-s-580-3.jpg",
        "images/cars/mercedes-maybach-s-580-4.jpg",
        "images/cars/mercedes-maybach-s-580-5.jpg",
        "images/cars/mercedes-maybach-s-580-6.jpg",
      ],
      hp: 496,
      top: 250,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol mild-hybrid",
      bags: 3,
      gen: "Z223 · 2027–present",
    },
  ),

  mk(
    32,
    "Mercedes-Benz V-Class",
    "Luxury passenger van",
    250,
    7,
    "Premium passenger van suited to airport transfers and group travel; seating depends on configuration.",
    {
      brand: "Mercedes-Benz",
      img: [
        "images/cars/mercedes-benz-v-class-1.jpg",
        "images/cars/mercedes-benz-v-class-2.jpg",
        "images/cars/mercedes-benz-v-class-3.jpg",
        "images/cars/mercedes-benz-v-class-4.jpg",
        "images/cars/mercedes-benz-v-class-5.jpg",
      ],
      hp: 237,
      top: 200,
      trans: "Automatic",
      drive: "RWD / AWD",
      fuel: "Diesel",
      bags: 6,
      gen: "W447 · 2014–present",
    },
  ),

  mk(
    33,
    "BMW X5 xDrive40i",
    "Luxury SUV",
    210,
    5,
    "Midsize luxury SUV with a turbocharged inline-six and xDrive all-wheel drive.",
    {
      brand: "BMW",
      img: [
        "images/cars/bmw-x5-xdrive40i-1.jpg",
        "images/cars/bmw-x5-xdrive40i-2.jpg",
        "images/cars/bmw-x5-xdrive40i-3.jpg",
        "images/cars/bmw-x5-xdrive40i-4.jpg",
        "images/cars/bmw-x5-xdrive40i-5.jpg",
        "images/cars/bmw-x5-xdrive40i-6.jpg",
      ],
      hp: 335,
      top: 250,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 5,
      gen: "G05 · 2018–present (40i)",
    },
  ),

  mk(
    34,
    "BMW X7 xDrive40i",
    "Full-size luxury SUV",
    300,
    7,
    "Three-row flagship BMW SUV with a turbocharged inline-six and xDrive all-wheel drive.",
    {
      brand: "BMW",
      img: [
        "images/cars/bmw-x7-xdrive40i-1.jpg",
        "images/cars/bmw-x7-xdrive40i-2.jpg",
        "images/cars/bmw-x7-xdrive40i-3.jpg",
        "images/cars/bmw-x7-xdrive40i-4.jpg",
        "images/cars/bmw-x7-xdrive40i-5.jpg",
        "images/cars/bmw-x7-xdrive40i-6.jpg",
      ],
      hp: 375,
      top: 250,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 5,
      gen: "G07 · 2019–present (40i)",
    },
  ),

  mk(
    35,
    "BMW M5",
    "Performance sedan",
    400,
    5,
    "High-performance executive sedan; the F90 generation uses a twin-turbo V8 and M xDrive.",
    {
      brand: "BMW",
      img: [
        "images/cars/bmw-m5-f90-1.jpg",
        "images/cars/bmw-m5-f90-2.jpg",
        "images/cars/bmw-m5-f90-3.jpg",
        "images/cars/bmw-m5-f90-4.jpg",
        "images/cars/bmw-m5-f90-5.jpg",
        "images/cars/bmw-m5-f90-6.jpg",
      ],
      hp: 600,
      top: 250,
      trans: "Automatic",
      drive: "AWD / RWD mode",
      fuel: "Petrol",
      bags: 3,
      gen: "F90 · 2018–2023",
    },
  ),

  mk(
    36,
    "BMW i8",
    "Plug-in hybrid sports car",
    450,
    4,
    "Plug-in hybrid sports car combining a turbocharged three-cylinder engine with an electric motor.",
    {
      brand: "BMW",
      img: [
        "images/cars/bmw-i8-1.jpg",
        "images/cars/bmw-i8-2.jpg",
        "images/cars/bmw-i8-3.jpg",
        "images/cars/bmw-i8-4.jpg",
        "images/cars/bmw-i8-5.jpg",
        "images/cars/bmw-i8-6.jpg",
      ],
      hp: 369,
      top: 250,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Plug-in hybrid",
      bags: 1,
      gen: "i8 · 2014–2020",
    },
  ),

  mk(
    37,
    "BMW 330i",
    "Compact executive sedan",
    120,
    5,
    "Balanced compact executive sedan with a turbocharged four-cylinder engine and rear-wheel or all-wheel drive.",
    {
      brand: "BMW",
      img: [
        "images/cars/bmw-330i-1.jpg",
        "images/cars/bmw-330i-2.jpg",
        "images/cars/bmw-330i-3.jpg",
        "images/cars/bmw-330i-4.jpg",
        "images/cars/bmw-330i-5.jpg",
        "images/cars/bmw-330i-6.jpg",
      ],
      hp: 255,
      top: 250,
      trans: "Automatic",
      drive: "RWD / AWD",
      fuel: "Petrol",
      bags: 3,
      gen: "G20 · 2019–present (330i)",
    },
  ),

  mk(
    38,
    "Porsche Cayenne",
    "Luxury SUV",
    280,
    5,
    "Luxury SUV with sports-car handling; engine output and equipment vary by model year and trim.",
    {
      brand: "Porsche",
      img: [
        "images/cars/porsche-cayenne-1.jpg",
        "images/cars/porsche-cayenne-2.jpg",
        "images/cars/porsche-cayenne-3.jpg",
        "images/cars/porsche-cayenne-4.jpg",
        "images/cars/porsche-cayenne-5.jpg",
        "images/cars/porsche-cayenne-6.jpg",
      ],
      hp: 335,
      top: 245,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 5,
      gen: "Third generation · 2026–2027 (v8)",
    },
  ),

  mk(
    39,
    "Porsche Macan",
    "Compact luxury SUV",
    190,
    5,
    "Compact performance SUV with a turbocharged petrol engine and all-wheel drive.",
    {
      brand: "Porsche",
      img: [
        "images/cars/porsche-macan-1.jpg",
        "images/cars/porsche-macan-2.jpg",
        "images/cars/porsche-macan-3.jpg",
        "images/cars/porsche-macan-4.jpg",
      ],
      hp: 261,
      top: 232,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 4,
      gen: "First generation · 2025–2026 (base)",
    },
  ),

  mk(
    40,
    "Porsche Panamera",
    "Luxury performance sedan",
    380,
    4,
    "Four-door Porsche grand tourer with a front-mounted engine and a performance-focused cabin.",
    {
      brand: "Porsche",
      img: [
        "images/cars/porsche-panamera-1.jpg",
        "images/cars/porsche-panamera-2.jpg",
        "images/cars/porsche-panamera-3.jpg",
        "images/cars/porsche-panamera-4.jpg",
        "images/cars/porsche-panamera-5.jpg",
        "images/cars/porsche-panamera-6.jpg",
      ],

      hp: 325,
      top: 270,
      trans: "Automatic",
      drive: "RWD / AWD",
      fuel: "E-Hybrid",
      bags: 3,
      gen: "971 · 2025–2027 (base)",
    },
  ),

  mk(
    41,
    "Porsche Taycan",
    "Electric performance sedan",
    340,
    5,
    "All-electric performance car with rapid charging capability and instant electric torque.",
    {
      brand: "Porsche",
      img: [
        "images/cars/porsche-taycan-1.jpg",
        "images/cars/porsche-taycan-2.jpg",
        "images/cars/porsche-taycan-3.jpg",
        "images/cars/porsche-taycan-4.jpg",
        "images/cars/porsche-taycan-5.jpg",
      ],
      hp: 402,
      top: 230,
      trans: "Automatic",
      drive: "RWD",
      fuel: "Electric",
      bags: 3,
      gen: "J1 · 2027–present (base, overboost figure)",
    },
  ),

  mk(
    42,
    "Range Rover P400",
    "Full-size luxury SUV",
    450,
    5,
    "Full-size luxury SUV with a mild-hybrid turbocharged inline-six and all-wheel drive.",
    {
      brand: "Land Rover",
      img: [
        "images/cars/range-rover-p400-1.jpg",
        "images/cars/range-rover-p400-2.jpg",
        "images/cars/range-rover-p400-3.jpg",
        "images/cars/range-rover-p400-4.jpg",
        "images/cars/range-rover-p400-5.jpg",
        "images/cars/range-rover-p400-6.jpg",
      ],
      hp: 395,
      top: 242,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol mild-hybrid",
      bags: 5,
      gen: "L460 · 2027–present (P400)",
    },
  ),

  mk(
    43,
    "Range Rover Sport P400",
    "Performance luxury SUV",
    350,
    5,
    "Sport-focused luxury SUV with a mild-hybrid inline-six and all-wheel drive.",
    {
      brand: "Land Rover",
      img: [
        "images/cars/range-rover-sport-p400-1.jpg",
        "images/cars/range-rover-sport-p400-2.jpg",
        "images/cars/range-rover-sport-p400-3.jpg",
        "images/cars/range-rover-sport-p400-4.jpg",
        "images/cars/range-rover-sport-p400-5.jpg",
        "images/cars/range-rover-sport-p400-6.jpg",
      ],
      hp: 395,
      top: 225,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol mild-hybrid",
      bags: 5,
      gen: "L461 · 2027–present (P400)",
    },
  ),

  mk(
    44,
    "Range Rover Evoque P250",
    "Compact luxury SUV",
    180,
    5,
    "Compact premium SUV with a turbocharged four-cylinder petrol engine and available all-wheel drive.",
    {
      brand: "Land Rover",
      img: [
        "images/cars/range-rover-evoque-p250-1.jpg",
        "images/cars/range-rover-evoque-p250-2.jpg",
        "images/cars/range-rover-evoque-p250-3.jpg",
        "images/cars/range-rover-evoque-p250-4.jpg",
      ],
      hp: 246,
      top: 230,
      trans: "Automatic",
      drive: "FWD / AWD",
      fuel: "Petrol",
      bags: 4,
      gen: "L551 · 2019–present (P250)",
    },
  ),

  mk(
    45,
    "Lexus LX 600",
    "Full-size luxury SUV",
    320,
    7,
    "Full-size luxury SUV with a twin-turbo V6, permanent four-wheel drive and available three-row seating.",
    {
      brand: "Lexus",
      img: [
        "images/cars/lexus-lx-600-1.jpg",
        "images/cars/lexus-lx-600-2.jpg",
        "images/cars/lexus-lx-600-3.jpg",
        "images/cars/lexus-lx-600-4.jpg",
        "images/cars/lexus-lx-600-5.jpg",
      ],
      hp: 409,
      top: 210,
      trans: "Automatic",
      drive: "4WD",
      fuel: "Petrol",
      bags: 5,
      gen: "J300 · 2027–present",
    },
  ),

  mk(
    46,
    "Lexus LS 500",
    "Luxury sedan",
    280,
    5,
    "Flagship Lexus sedan powered by a twin-turbo V6; rear-wheel or all-wheel drive depends on market.",
    {
      brand: "Lexus",
      img: [
        "images/cars/lexus-ls-500-1.jpg",
        "images/cars/lexus-ls-500-2.jpg",
        "images/cars/lexus-ls-500-3.jpg",
        "images/cars/lexus-ls-500-4.jpg",
        "images/cars/lexus-ls-500-5.jpg",
      ],
      hp: 416,
      top: 250,
      trans: "Automatic",
      drive: "RWD / AWD",
      fuel: "Petrol",
      bags: 3,
      gen: "XF50 · 2026–present",
    },
  ),

  mk(
    47,
    "Lexus RX 350",
    "Luxury SUV",
    170,
    5,
    "Comfort-focused midsize luxury SUV with a turbocharged four-cylinder petrol engine in current-generation form.",
    {
      brand: "Lexus",
      img: [
        "images/cars/lexus-rx-350-1.jpg",
        "images/cars/lexus-rx-350-2.jpg",
        "images/cars/lexus-rx-350-3.jpg",
        "images/cars/lexus-rx-350-4.jpg",
        "images/cars/lexus-rx-350-5.jpg",
        "images/cars/lexus-rx-350-6.jpg",
      ],
      hp: 275,
      top: 200,
      trans: "Automatic",
      drive: "FWD / AWD",
      fuel: "Petrol",
      bags: 5,
      gen: "AL30 · 2022–present (RX 350)",
    },
  ),

  mk(
    48,
    "Lexus ES 300h",
    "Hybrid luxury sedan",
    140,
    5,
    "Front-wheel-drive luxury sedan with a self-charging petrol-electric hybrid powertrain.",
    {
      brand: "Lexus",
      img: [
        "images/cars/lexus-es-300h-1.jpg",
        "images/cars/lexus-es-300h-2.jpg",
        "images/cars/lexus-es-300h-3.jpg",
        "images/cars/lexus-es-300h-4.jpg",
        "images/cars/lexus-es-300h-5.jpg",
      ],
      hp: 215,
      top: 180,
      trans: "e-CVT",
      drive: "FWD",
      fuel: "Hybrid",
      bags: 3,
      gen: "XZ10 · 2018–present",
    },
  ),

  mk(
    49,
    "Cadillac Escalade",
    "Full-size luxury SUV",
    330,
    7,
    "Large American luxury SUV with a naturally aspirated V8 and available four-wheel drive.",
    {
      brand: "Cadillac",
      img: [
        "images/cars/cadillac-escalade-1.jpg",
        "images/cars/cadillac-escalade-2.jpg",
        "images/cars/cadillac-escalade-3.jpg",
        "images/cars/cadillac-escalade-4.jpg",
        "images/cars/cadillac-escalade-5.jpg",
        "images/cars/cadillac-escalade-6.jpg",
      ],
      hp: 420,
      top: 180,
      trans: "Automatic",
      drive: "RWD / 4WD",
      fuel: "Petrol",
      bags: 6,
      gen: "Fifth generation · 2021–present (6.2L V8)",
    },
  ),

  mk(
    50,
    "Cadillac CT5-V Blackwing",
    "Performance sedan",
    400,
    5,
    "Rear-wheel-drive performance sedan powered by a supercharged 6.2-litre V8.",
    {
      brand: "Cadillac",
      img: [
        "images/cars/cadillac-ct5-v-blackwing-1.jpg",
        "images/cars/cadillac-ct5-v-blackwing-2.jpg",
        "images/cars/cadillac-ct5-v-blackwing-3.jpg",
        "images/cars/cadillac-ct5-v-blackwing-4.jpg",
      ],
      hp: 668,
      top: 322,
      trans: "Manual / Automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 3,
      gen: "CT5-V Blackwing · 2022–present",
    },
  ),

  mk(
    51,
    "Cadillac XT6",
    "Three-row luxury SUV",
    200,
    6,
    "Three-row midsize luxury crossover; six seats are typical with second-row captain's chairs.",
    {
      brand: "Cadillac",
      img: [
        "images/cars/cadillac-xt6-1.jpg",
        "images/cars/cadillac-xt6-2.jpg",
        "images/cars/cadillac-xt6-3.jpg",
      ],
      hp: 310,
      top: 210,
      trans: "Automatic",
      drive: "FWD / AWD",
      fuel: "Petrol",
      bags: 5,
      gen: "XT6 · 2020–present (3.6L V6)",
    },
  ),

  mk(
    52,
    "Nissan GT-R",
    "Sports coupe",
    450,
    4,
    "Twin-turbocharged all-wheel-drive performance coupe with a rear transaxle and compact rear seats.",
    {
      brand: "Nissan",
      img: [
        "images/cars/nissan-gt-r-1.jpg",
        "images/cars/nissan-gt-r-2.jpg",
        "images/cars/nissan-gt-r-3.jpg",
        "images/cars/nissan-gt-r-4.jpg",
        "images/cars/nissan-gt-r-5.jpg",
      ],
      hp: 565,
      top: 315,
      trans: "Automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 2,
      gen: "R35 · 2007–2024",
    },
  ),

  mk(
    53,
    "Nissan Patrol V8",
    "Full-size SUV",
    230,
    7,
    "Large body-on-frame SUV with a naturally aspirated V8 and selectable four-wheel drive.",
    {
      brand: "Nissan",
      img: [
        "images/cars/nissan-patrol-v8-1.jpg",
        "images/cars/nissan-patrol-v8-2.jpg",
        "images/cars/nissan-patrol-v8-3.jpg",
        "images/cars/nissan-patrol-v8-4.jpg",
      ],
      hp: 400,
      top: 210,
      trans: "Automatic",
      drive: "4WD",
      fuel: "Petrol",
      bags: 5,
      gen: "Y62 · 2010–2024 (5.6L V8)",
    },
  ),

  mk(
    54,
    "Nissan Sunny",
    "Compact sedan",
    40,
    5,
    "Economical compact sedan designed for practical everyday commuting.",
    {
      brand: "Nissan",
      img: [
        "images/cars/nissan-sunny-1.jpg",
        "images/cars/nissan-sunny-2.jpg",
        "images/cars/nissan-sunny-3.jpg",
      ],
      hp: 118,
      top: 180,
      trans: "Automatic / CVT",
      drive: "FWD",
      fuel: "Petrol",
      bags: 3,
      gen: "N17 · 2011–2022 (1.6L market version)",
    },
  ),

  mk(
    55,
    "Toyota Land Cruiser 300",
    "Full-size SUV",
    260,
    7,
    "Flagship body-on-frame SUV with full-time four-wheel drive; engine options vary by market.",
    {
      brand: "Toyota",
      img: [
        "images/cars/toyota-land-cruiser-300-1.jpg",
        "images/cars/toyota-land-cruiser-300-2.jpg",
        "images/cars/toyota-land-cruiser-300-3.jpg",
        "images/cars/toyota-land-cruiser-300-4.jpg",
      ],
      hp: 409,
      top: 210,
      trans: "Automatic",
      drive: "4WD",
      fuel: "Petrol",
      bags: 5,
      gen: "J300 · 2021–present (3.5L twin-turbo V6)",
    },
  ),

  mk(
    56,
    "Toyota Camry 2.5",
    "Midsize sedan",
    70,
    5,
    "Roomy midsize sedan with a naturally aspirated four-cylinder petrol engine and front-wheel drive.",
    {
      brand: "Toyota",
      img: [
        "images/cars/toyota-camry-2-5-1.jpg",
        "images/cars/toyota-camry-2-5-2.jpg",
        "images/cars/toyota-camry-2-5-3.jpg",
        "images/cars/toyota-camry-2-5-4.jpg",
        "images/cars/toyota-camry-2-5-5.jpg",
        "images/cars/toyota-camry-2-5-6.jpg",
      ],
      hp: 203,
      top: 210,
      trans: "Automatic",
      drive: "FWD",
      fuel: "Petrol",
      bags: 3,
      gen: "XV70 · 2017–2024 (2.5L petrol)",
    },
  ),

  mk(
    57,
    "Toyota HiAce 2.8 Diesel",
    "Passenger van",
    130,
    12,
    "Practical passenger van with a 2.8-litre turbo-diesel engine; seating depends on body and market configuration.",
    {
      brand: "Toyota",
      img: [
        "images/cars/toyota-hiace-2-8-diesel-1.jpg",
        "images/cars/toyota-hiace-2-8-diesel-2.jpg",
        "images/cars/toyota-hiace-2-8-diesel-3.jpg",
      ],
      hp: 174,
      top: 170,
      trans: "Automatic / Manual",
      drive: "RWD",
      fuel: "Diesel",
      bags: 6,
      gen: "H300 · 2019–present (2.8L diesel)",
    },
  ),

  // Latest additions

  mk(
    58,
    "Mercedes-Benz CLA 250+ with EQ Technology",
    "Electric luxury sedan",
    160,
    5,
    "All-electric compact luxury sedan with a long-range battery, rapid DC charging and a minimalist digital cabin.",
    {
      brand: "Mercedes-Benz",
      img: [
        "images/cars/mercedes-benz-cla-250-1.jpg",
        "images/cars/mercedes-benz-cla-250-2.jpg",
        "images/cars/mercedes-benz-cla-250-3.jpg",
        "images/cars/mercedes-benz-cla-250-4.jpg",
        "images/cars/mercedes-benz-cla-250-5.jpg",
        "images/cars/mercedes-benz-cla-250-6.jpg",
      ],
      hp: 268,
      top: 209,
      trans: "2-speed automatic",
      drive: "RWD",
      fuel: "Electric",
      bags: 3,
      gen: "New generation · 2026 (CLA 250+ EQ)",
    },
  ),

  mk(
    59,
    "BMW iX3 50 xDrive",
    "Electric luxury SUV",
    220,
    5,
    "New-generation electric BMW SUV with dual-motor all-wheel drive, strong acceleration and a technology-focused cabin.",
    {
      brand: "BMW",
      img: [
        "images/cars/bmw-ix3-50-xdrive-2026-1.jpg",
        "images/cars/bmw-ix3-50-xdrive-2026-2.jpg",
        "images/cars/bmw-ix3-50-xdrive-2026-3.jpg",
        "images/cars/bmw-ix3-50-xdrive-2026-4.jpg",
        "images/cars/bmw-ix3-50-xdrive-2026-5.jpg",
        "images/cars/bmw-ix3-50-xdrive-2026-6.jpg",
      ],
      hp: 463,
      top: 210,
      trans: "Single-speed automatic",
      drive: "AWD",
      fuel: "Electric",
      bags: 5,
      gen: "Neue Klasse · 2026 iX3 50 xDrive",
    },
  ),

  mk(
    60,
    "Lamborghini Temerario",
    "Plug-in hybrid supercar",
    1200,
    2,
    "Next-generation Lamborghini supercar combining a twin-turbo V8 with three electric motors for explosive hybrid performance.",
    {
      brand: "Lamborghini",
      img: [
        "images/cars/lamborghini-temerario-2026-1.jpg",
        "images/cars/lamborghini-temerario-2026-2.jpg",
        "images/cars/lamborghini-temerario-2026-3.jpg",
        "images/cars/lamborghini-temerario-2026-4.jpg",
        "images/cars/lamborghini-temerario-2026-5.jpg",
        "images/cars/lamborghini-temerario-2026-6.jpg",
      ],
      hp: 907,
      top: 343,
      trans: "8-speed dual-clutch automatic",
      drive: "AWD",
      fuel: "Plug-in hybrid",
      bags: 1,
      gen: "Temerario · 2025–present",
    },
  ),

  mk(
    61,
    "Toyota RAV4 Hybrid",
    "Hybrid SUV",
    85,
    5,
    "Redesigned RAV4 with Toyota's fifth-generation hybrid system, practical cabin space and available all-wheel drive.",
    {
      brand: "Toyota",
      img: [
        "images/cars/toyota-rav4-hybrid-2026-1.jpg",
        "images/cars/toyota-rav4-hybrid-2026-2.jpg",
        "images/cars/toyota-rav4-hybrid-2026-3.jpg",
        "images/cars/toyota-rav4-hybrid-2026-4.jpg",
        "images/cars/toyota-rav4-hybrid-2026-5.jpg",
        "images/cars/toyota-rav4-hybrid-2026-6.jpg",
      ],
      hp: 236,
      top: 180,
      trans: "e-CVT",
      drive: "FWD / AWD",
      fuel: "Hybrid",
      bags: 5,
      gen: "Sixth generation · 2026 (hybrid AWD rating)",
    },
  ),

  mk(
    62,
    "Lexus ES 350h",
    "Hybrid luxury sedan",
    175,
    5,
    "Latest-generation Lexus hybrid sedan pairing a 2.5-litre petrol engine with electric motors for quiet, efficient executive travel.",
    {
      brand: "Lexus",
      img: [
        "images/cars/lexus-es-350h-2026-1.jpg",
        "images/cars/lexus-es-350h-2026-2.jpg",
        "images/cars/lexus-es-350h-2026-3.jpg",
        "images/cars/lexus-es-350h-2026-4.jpg",
        "images/cars/lexus-es-350h-2026-5.jpg",
        "images/cars/lexus-es-350h-2026-6.jpg",
      ],
      hp: 244,
      top: 180,
      trans: "e-CVT",
      drive: "FWD / AWD",
      fuel: "Hybrid",
      bags: 3,
      gen: "Eighth generation · 2026 ES 350h",
    },
  ),

  mk(
    63,
    "Porsche Cayenne Electric",
    "Electric luxury SUV",
    420,
    5,
    "All-electric Porsche SUV with dual-motor all-wheel drive, high-speed charging and sports-car-inspired handling.",
    {
      brand: "Porsche",
      img: [
        "images/cars/porsche-cayenne-electric-2026-1.jpg",
        "images/cars/porsche-cayenne-electric-2026-2.jpg",
        "images/cars/porsche-cayenne-electric-2026-3.jpg",
        "images/cars/porsche-cayenne-electric-2026-4.jpg",
        "images/cars/porsche-cayenne-electric-2026-5.jpg",
        "images/cars/porsche-cayenne-electric-2026-6.jpg",
      ],
      hp: 436,
      top: 230,
      trans: "Single-speed automatic",
      drive: "AWD",
      fuel: "Electric",
      bags: 5,
      gen: "Fourth generation · 2026 Cayenne Electric (base)",
    },
  ),

  mk(
    64,
    "Audi Q6 e-tron quattro",
    "Electric luxury SUV",
    230,
    5,
    "Premium electric SUV built on Audi's PPE platform, with dual-motor quattro traction and a modern digital interior.",
    {
      brand: "Audi",
      img: [
        "images/cars/audi-q6-e-tron-quattro-2026-1.jpg",
        "images/cars/audi-q6-e-tron-quattro-2026-2.jpg",
        "images/cars/audi-q6-e-tron-quattro-2026-3.jpg",
        "images/cars/audi-q6-e-tron-quattro-2026-4.jpg",
        "images/cars/audi-q6-e-tron-quattro-2026-5.jpg",
        "images/cars/audi-q6-e-tron-quattro-2026-6.jpg",
      ],
      hp: 382,
      top: 210,
      trans: "Single-speed automatic",
      drive: "AWD",
      fuel: "Electric",
      bags: 5,
      gen: "Q6 e-tron · 2025–present (quattro variant)",
    },
  ),

  mk(
    65,
    "Bentley Continental GT Speed",
    "Plug-in hybrid grand tourer",
    950,
    4,
    "Fourth-generation grand tourer with an ultra-performance V8 plug-in hybrid powertrain, handcrafted cabin and all-wheel drive.",
    {
      brand: "Bentley",
      img: [
        "images/cars/bentley-continental-gt-speed-2025-1.jpg",
        "images/cars/bentley-continental-gt-speed-2025-2.jpg",
        "images/cars/bentley-continental-gt-speed-2025-3.jpg",
        "images/cars/bentley-continental-gt-speed-2025-4.jpg",
        "images/cars/bentley-continental-gt-speed-2025-5.jpg",
        "images/cars/bentley-continental-gt-speed-2025-6.jpg",
        "images/cars/bentley-continental-gt-speed-2025-7.jpg",
        "images/cars/bentley-continental-gt-speed-2025-8.jpg",
        "images/cars/bentley-continental-gt-speed-2025-9.jpg",
        "images/cars/bentley-continental-gt-speed-2025-10.jpg",
        "images/cars/bentley-continental-gt-speed-2025-11jpg",
        "images/cars/bentley-continental-gt-speed-2025-12.jpg",
      ],
      hp: 771,
      top: 335,
      trans: "8-speed dual-clutch automatic",
      drive: "AWD",
      fuel: "Plug-in hybrid",
      bags: 2,
      gen: "Fourth generation · 2025–present",
    },
  ),

  // New brands: Bugatti, Tesla, Abarth, Dodge, Maserati, Jaguar, Ford, Chevrolet, Alfa Romeo (3 cars each).
  // Photos: put a file named like the car (e.g. images/cars/bugatti-chiron.png) in images/cars/.
  mk(
    66,
    "Bugatti Chiron",
    "Supercar coupe",
    5500,
    2,
    "Quad-turbocharged 8.0-litre W16 hypercar with all-wheel drive and a hand-finished cabin.",
    {
      brand: "Bugatti",
      img: [
        "images/cars/2017-Bugatti-Chiron-1.jpg",
        "images/cars/2017-Bugatti-Chiron-2.jpg",
        "images/cars/2017-Bugatti-Chiron-3.jpg",
        "images/cars/2017-Bugatti-Chiron-4.jpg",
        "images/cars/2017-Bugatti-Chiron-5.jpg",
        "images/cars/2017-Bugatti-Chiron-6.jpg",
      ],
      hp: 1479,
      top: 420,
      trans: "7-speed dual-clutch",
      drive: "AWD",
      fuel: "Petrol",
      bags: 1,
      gen: "Chiron · 2016–2024",
    },
  ),
  mk(
    67,
    "Bugatti Veyron 16.4",
    "Supercar coupe",
    3800,
    2,
    "The original 1,001 PS W16 hypercar with all-wheel drive, a landmark of modern speed.",
    {
      brand: "Bugatti",
      img: [
        "images/cars/Bugatti Veyron 16.4-1.jpg",
        "images/cars/Bugatti Veyron 16.4-2.jpg",
        "images/cars/Bugatti Veyron 16.4-3.jpg",
        "images/cars/Bugatti Veyron 16.4-4.jpg",
        "images/cars/Bugatti Veyron 16.4-5.jpg",
      ],
      hp: 987,
      top: 407,
      trans: "7-speed dual-clutch",
      drive: "AWD",
      fuel: "Petrol",
      bags: 1,
      gen: "Veyron 16.4 · 2005–2015",
    },
  ),
  mk(
    68,
    "Bugatti Divo",
    "Supercar coupe",
    6000,
    2,
    "Track-focused W16 hypercar tuned for cornering, with aggressive aerodynamics and very limited production.",
    {
      brand: "Bugatti",
        img: [
        "images/cars/Bugatti Divo-1.jpg",
        "images/cars/Bugatti Divo-2.jpg",
        "images/cars/Bugatti Divo-3.jpg",
        "images/cars/Bugatti Divo-4.jpg",
        "images/cars/Bugatti Divo-5.jpg",
        "images/cars/Bugatti Divo-6.jpg",
        "images/cars/Bugatti Divo-7.jpg",
      ],
      hp: 1479,
      top: 380,
      trans: "7-speed dual-clutch",
      drive: "AWD",
      fuel: "Petrol",
      bags: 1,
      gen: "Divo · 2019–2021",
    },
  ),
  mk(
    69,
    "Tesla Model S Plaid",
    "Electric luxury sedan",
    260,
    5,
    "Tri-motor all-electric sedan with rapid acceleration, long range and a minimalist cabin.",
    {
      brand: "Tesla",
       img: [
        "images/cars/Tesla Model S Plaid-1.jpg",
        "images/cars/Tesla Model S Plaid-2.jpg",
        "images/cars/Tesla Model S Plaid-3.jpg",
        "images/cars/Tesla Model S Plaid-4.jpg",
        "images/cars/Tesla Model S Plaid-5.jpg",
        "images/cars/Tesla Model S Plaid-6.jpg",
      ],
      hp: 1020,
      top: 322,
      trans: "Single-speed automatic",
      drive: "AWD",
      fuel: "Electric",
      bags: 3,
      gen: "Model S · 2021–present (Plaid)",
    },
  ),
  mk(
    70,
    "Tesla Model X Plaid",
    "Electric luxury SUV",
    290,
    6,
    "Tri-motor all-electric SUV with falcon-wing doors and a spacious, tech-led cabin.",
    {
      brand: "Tesla",
         img: [
        "images/cars/Tesla Model X Plaid-1.jpg",
        "images/cars/Tesla Model X Plaid-2.jpg",
        "images/cars/Tesla Model X Plaid-3.jpg",
        "images/cars/Tesla Model X Plaid-4.jpg",
        "images/cars/Tesla Model X Plaid-5.jpg",
        "images/cars/Tesla Model X Plaid-6.jpg",
      ],
      hp: 1020,
      top: 262,
      trans: "Single-speed automatic",
      drive: "AWD",
      fuel: "Electric",
      bags: 5,
      gen: "Model X · 2022–present (Plaid)",
    },
  ),
  mk(
    71,
    "Tesla Model 3 Performance",
    "Electric compact sedan",
    150,
    5,
    "Dual-motor all-electric sports sedan that is quick, efficient and easy to drive in town.",
    {
      brand: "Tesla",
      img: [
        "images/cars/Tesla Model 3 Performance-1.jpg",
        "images/cars/Tesla Model 3 Performance-2.jpg",
        "images/cars/Tesla Model 3 Performance-3.jpg",
        "images/cars/Tesla Model 3 Performance-4.jpg",
        "images/cars/Tesla Model 3 Performance-5.jpg",
        "images/cars/Tesla Model 3 Performance-6.jpg",
      ],
      hp: 510,
      top: 261,
      trans: "Single-speed automatic",
      drive: "AWD",
      fuel: "Electric",
      bags: 3,
      gen: "Model 3 · 2024–present (Performance)",
    },
  ),
  mk(
    72,
    "Abarth 595 Competizione",
    "Compact hatchback",
    95,
    4,
    "Pocket-sized turbocharged hot hatch with a sporty exhaust and playful handling.",
    {
      brand: "Abarth",
      img: [
        "images/cars/Abarth 595 Competizione-1.jpg",
        "images/cars/Abarth 595 Competizione-2.jpg",
        "images/cars/Abarth 595 Competizione-3.jpg",
        "images/cars/Abarth 595 Competizione-4.jpg",
      ],
      hp: 180,
      top: 225,
      trans: "5-speed manual",
      drive: "FWD",
      fuel: "Petrol",
      bags: 1,
      gen: "595 · 2016–present",
    },
  ),
  mk(
    73,
    "Abarth 695 Biposto",
    "Compact hatchback",
    140,
    2,
    "Track-inspired two-seat hot hatch with a dog-ring gearbox and a limited-slip differential.",
    {
      brand: "Abarth",
      img: [
       "images/cars/Abarth 695 Biposto-1.jpg",
        "images/cars/Abarth 695 Biposto-2.jpg",
        "images/cars/Abarth 695 Biposto-3.jpg",
      ],
      hp: 190,
      top: 230,
      trans: "5-speed manual",
      drive: "FWD",
      fuel: "Petrol",
      bags: 1,
      gen: "695 Biposto · 2015–2019",
    },
  ),
  mk(
    74,
    "Abarth 124 Spider",
    "Sports coupe",
    120,
    2,
    "Open-top rear-wheel-drive roadster with a turbocharged 1.4-litre engine.",
    {
      brand: "Abarth",
      img: [
        "images/cars/Abarth 124 Spider-1.jpg",
        "images/cars/Abarth 124 Spider-2.jpg",
        "images/cars/Abarth 124 Spider-3.jpg",
        "images/cars/Abarth 124 Spider-4.jpg",
      ],
      hp: 170,
      top: 232,
      trans: "6-speed manual",
      drive: "RWD",
      fuel: "Petrol",
      bags: 1,
      gen: "124 Spider · 2016–2020",
    },
  ),
  mk(
    75,
    "Dodge Challenger SRT Hellcat",
    "Sports coupe",
    320,
    5,
    "Supercharged V8 muscle coupe with rear-wheel drive and a roomy, comfortable cabin.",
    {
      brand: "Dodge",
       img: [
        "images/cars/Dodge Challenger SRT Hellcat-1.jpg",
        "images/cars/Dodge Challenger SRT Hellcat-2.jpg",
        "images/cars/Dodge Challenger SRT Hellcat-3.jpg",
        "images/cars/Dodge Challenger SRT Hellcat-4.jpg",
        "images/cars/Dodge Challenger SRT Hellcat-5.jpg",
        "images/cars/Dodge Challenger SRT Hellcat-6.jpg",
      ],
      hp: 717,
      top: 320,
      trans: "8-speed automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 3,
      gen: "LC · 2015–2023 (Hellcat)",
    },
  ),
  mk(
    76,
    "Dodge Charger SRT Hellcat",
    "Performance sedan",
    330,
    5,
    "Four-door muscle sedan with a supercharged 6.2-litre V8 and rear-wheel drive.",
    {
      brand: "Dodge",
      img: [
        "images/cars/Dodge Charger SRT Hellcat-1.jpg",
        "images/cars/Dodge Charger SRT Hellcat-2.jpg",
        "images/cars/Dodge Charger SRT Hellcat-3.jpg",
        "images/cars/Dodge Charger SRT Hellcat-4.jpg",
        "images/cars/Dodge Charger SRT Hellcat-5.jpg",
        "images/cars/Dodge Charger SRT Hellcat-6.jpg",
      ],
      hp: 707,
      top: 328,
      trans: "8-speed automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 4,
      gen: "LD · 2015–2023 (Hellcat)",
    },
  ),
  mk(
    77,
    "Dodge Durango SRT Hellcat",
    "Performance SUV",
    340,
    7,
    "Three-row SUV with a supercharged V8, all-wheel drive and strong towing ability.",
    {
      brand: "Dodge",
      img: [
        "images/cars/Dodge Durango SRT Hellcat-1.jpg",
        "images/cars/Dodge Durango SRT Hellcat-2.jpg",
        "images/cars/Dodge Durango SRT Hellcat-3.jpg",
        "images/cars/Dodge Durango SRT Hellcat-4.jpg",
        "images/cars/Dodge Durango SRT Hellcat-5.jpg",
        "images/cars/Dodge Durango SRT Hellcat-6.jpg",
      ],
      hp: 710,
      top: 290,
      trans: "8-speed automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 5,
      gen: "WD · 2021–2023 (SRT Hellcat)",
    },
  ),
  mk(
    78,
    "Maserati Ghibli Trofeo",
    "Luxury performance sedan",
    360,
    5,
    "Italian luxury sedan with a twin-turbocharged V8 and a distinctive exhaust note.",
    {
      brand: "Maserati",
       img: [
        "images/cars/2018 Maserati GranCabrio Sport-1.jpg",
        "images/cars/2018 Maserati GranCabrio Sport-2.jpg",
        "images/cars/2018 Maserati GranCabrio Sport-3.jpg",
        "images/cars/2018 Maserati GranCabrio Sport-4.jpg",
        "images/cars/2018 Maserati GranCabrio Sport-5.jpg",
        "images/cars/2018 Maserati GranCabrio Sport-6.jpg",
      ],
      hp: 572,
      top: 326,
      trans: "8-speed automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 3,
      gen: "M157 · 2021–2023 (Trofeo)",
    },
  ),
  mk(
    79,
    "Maserati Levante GTS",
    "Luxury SUV",
    380,
    5,
    "Italian luxury SUV with a twin-turbocharged V8 and all-wheel drive.",
    {
      brand: "Maserati",
       img: [
        "images/cars/Maserati Levante GTS-1.jpg",
        "images/cars/Maserati Levante GTS-2.jpg",
        "images/cars/Maserati Levante GTS-3.jpg",
        "images/cars/Maserati Levante GTS-4.jpg",
        "images/cars/Maserati Levante GTS-5.jpg",
      ],
      hp: 542,
      top: 292,
      trans: "8-speed automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 4,
      gen: "M161 · 2018–2023 (GTS)",
    },
  ),
  mk(
    80,
    "Maserati MC20",
    "Supercar coupe",
    750,
    2,
    "Mid-engine Italian supercar with a twin-turbocharged V6 and butterfly doors.",
    {
      brand: "Maserati",
         img: [
        "images/cars/2023 Maserati MC20 Cielo-1.jpg",
        "images/cars/2023 Maserati MC20 Cielo-2.jpg",
        "images/cars/2023 Maserati MC20 Cielo-3.jpg",
        "images/cars/2023 Maserati MC20 Cielo-4.jpg",
        "images/cars/2023 Maserati MC20 Cielo-5.jpg",
        "images/cars/2023 Maserati MC20 Cielo-6.jpg",
      ],
      hp: 621,
      top: 325,
      trans: "8-speed dual-clutch",
      drive: "RWD",
      fuel: "Petrol",
      bags: 1,
      gen: "MC20 · 2022–present",
    },
  ),
  mk(
    81,
    "Jaguar F-Type R",
    "Sports coupe",
    420,
    2,
    "Supercharged V8 sports coupe with all-wheel drive and a vocal exhaust.",
    {
      brand: "Jaguar",
         img: [
        "images/cars/Jaguar F-Type R-1.jpg",
        "images/cars/Jaguar F-Type R-2.jpg",
        "images/cars/Jaguar F-Type R-3.jpg",
        "images/cars/Jaguar F-Type R-4.jpg",
        "images/cars/Jaguar F-Type R-5.jpg",
        "images/cars/Jaguar F-Type R-6.jpg",
      ],
      hp: 575,
      top: 300,
      trans: "8-speed automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 1,
      gen: "X152 · 2017–2024 (R)",
    },
  ),
  mk(
    82,
    "Jaguar F-Pace SVR",
    "Performance SUV",
    310,
    5,
    "Performance SUV with a supercharged V8 and all-wheel drive.",
    {
      brand: "Jaguar",
       img: [
        "images/cars/Jaguar F-Pace SVR-1.jpg",
        "images/cars/Jaguar F-Pace SVR-2.jpg",
        "images/cars/Jaguar F-Pace SVR-3.jpg",
        "images/cars/Jaguar F-Pace SVR-4.jpg",
        "images/cars/Jaguar F-Pace SVR-5.jpg",
        "images/cars/Jaguar F-Pace SVR-6.jpg",
      ],
      hp: 550,
      top: 283,
      trans: "8-speed automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 4,
      gen: "X761 · 2018–2024 (SVR)",
    },
  ),
  mk(
    83,
    "Jaguar I-Pace",
    "Electric luxury SUV",
    210,
    5,
    "All-electric SUV with dual-motor all-wheel drive and a smooth, quiet drive.",
    {
      brand: "Jaguar",
       img: [
        "images/cars/Jaguar I-Pace-1.jpg",
        "images/cars/Jaguar I-Pace-2.jpg",
        "images/cars/Jaguar I-Pace-3.jpg",
        "images/cars/Jaguar I-Pace-4.jpg",
        "images/cars/Jaguar I-Pace-5.jpg",
        "images/cars/Jaguar I-Pace-6.jpg",
      ],
      hp: 394,
      top: 200,
      trans: "Single-speed automatic",
      drive: "AWD",
      fuel: "Electric",
      bags: 4,
      gen: "X590 · 2018–2024",
    },
  ),
  mk(
    84,
    "Ford Mustang GT",
    "Sports coupe",
    190,
    4,
    "Classic V8 pony car with rear-wheel drive and strong everyday usability.",
    {
      brand: "Ford",
      img: [
        "images/cars/2015 Ford Mustang GT-1.jpg",
        "images/cars/2015 Ford Mustang GT02.jpg",
        "images/cars/2015 Ford Mustang GT-3.jpg",
        "images/cars/2015 Ford Mustang GT-4.jpg",
        "images/cars/2015 Ford Mustang GT-5.jpg",
      ],
      hp: 460,
      top: 250,
      trans: "10-speed automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 2,
      gen: "S550 · 2018–2023 (GT 5.0)",
    },
  ),
  mk(
    85,
    "Ford Mustang Shelby GT500",
    "Sports coupe",
    480,
    4,
    "Supercharged V8 flagship Mustang with a dual-clutch gearbox and track-ready aerodynamics.",
    {
      brand: "Ford",
      img: [
        "images/cars/2020 Ford Mustang Shelby GT500-1.jpg",
        "images/cars/2020 Ford Mustang Shelby GT500-2.jpg",
        "images/cars/2020 Ford Mustang Shelby GT500-3.jpg",
        "images/cars/2020 Ford Mustang Shelby GT500-4.jpg",
        "images/cars/2020 Ford Mustang Shelby GT500-5.jpg",
        "images/cars/2020 Ford Mustang Shelby GT500-6.jpg",
      ],
      hp: 760,
      top: 289,
      trans: "7-speed dual-clutch",
      drive: "RWD",
      fuel: "Petrol",
      bags: 2,
      gen: "S550 · 2020–2022 (GT500)",
    },
  ),
  mk(
    86,
    "Ford F-150 Raptor",
    "Performance pickup",
    230,
    5,
    "Off-road performance pickup with a twin-turbo V6, long-travel suspension and four-wheel drive.",
    {
      brand: "Ford",
      img: [
        "images/cars/Ford F-150 Raptor-1.jpg",
        "images/cars/Ford F-150 Raptor-2.jpg",
        "images/cars/Ford F-150 Raptor-3.jpg",
        "images/cars/Ford F-150 Raptor-4.jpg",
        "images/cars/Ford F-150 Raptor-5.jpg",
        "images/cars/Ford F-150 Raptor-6.jpg",
      ],
      hp: 450,
      top: 170,
      trans: "10-speed automatic",
      drive: "4WD",
      fuel: "Petrol",
      bags: 4,
      gen: "Raptor · 2017–2023",
    },
  ),
  mk(
    87,
    "Chevrolet Corvette Stingray",
    "Sports coupe",
    360,
    2,
    "Mid-engine American sports car with a naturally aspirated V8 and rear-wheel drive.",
    {
      brand: "Chevrolet",
      img: [
        "images/cars/Chevrolet Corvette C7 Stingray Z51-1.jpg",
        "images/cars/Chevrolet Corvette C7 Stingray Z51-2.jpg",
        "images/cars/Chevrolet Corvette C7 Stingray Z51-3.jpg",
        "images/cars/Chevrolet Corvette C7 Stingray Z51-4.jpg",
        "images/cars/Chevrolet Corvette C7 Stingray Z51-5.jpg",
        "images/cars/Chevrolet Corvette C7 Stingray Z51-6.jpg",
      ],
      hp: 495,
      top: 312,
      trans: "8-speed dual-clutch",
      drive: "RWD",
      fuel: "Petrol",
      bags: 2,
      gen: "C8 · 2020–present (Z51)",
    },
  ),
  mk(
    88,
    "Chevrolet Camaro ZL1",
    "Sports coupe",
    390,
    4,
    "Supercharged V8 muscle coupe with track-tuned handling and rear-wheel drive.",
    {
      brand: "Chevrolet",
      img: [
        "images/cars/2018 Hennessey THE EXORCIST Camaro ZL1-1.jpg",
        "images/cars/2018 Hennessey THE EXORCIST Camaro ZL1-2.jpg",
        "images/cars/2018 Hennessey THE EXORCIST Camaro ZL1-3.jpg",
        "images/cars/2018 Hennessey THE EXORCIST Camaro ZL1-4.jpg",
        "images/cars/2018 Hennessey THE EXORCIST Camaro ZL1-5.jpg",
        "images/cars/2018 Hennessey THE EXORCIST Camaro ZL1-6.jpg",
      ],
      hp: 650,
      top: 318,
      trans: "10-speed automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 2,
      gen: "Sixth generation · 2017–2023 (ZL1)",
    },
  ),
  mk(
    89,
    "Chevrolet Tahoe",
    "Full-size SUV",
    210,
    7,
    "Large body-on-frame SUV with a V8, three rows of seats and plenty of luggage space.",
    {
      brand: "Chevrolet",
      img: [
        "images/cars/Chevrolet Tahoe-1.jpg",
        "images/cars/Chevrolet Tahoe-2.jpg",
        "images/cars/Chevrolet Tahoe-3.jpg",
        "images/cars/Chevrolet Tahoe-4.jpg",
        "images/cars/Chevrolet Tahoe-5.jpg",
        "images/cars/Chevrolet Tahoe-6.jpg",
      ],
      hp: 355,
      top: 180,
      trans: "10-speed automatic",
      drive: "RWD / 4WD",
      fuel: "Petrol",
      bags: 6,
      gen: "Fifth generation · 2021–present (5.3L V8)",
    },
  ),
  mk(
    90,
    "Alfa Romeo Giulia Quadrifoglio",
    "Performance sedan",
    330,
    5,
    "Sharp-handling Italian sports sedan with a twin-turbocharged V6 and rear-wheel drive.",
    {
      brand: "Alfa Romeo",
      img: [
        "images/cars/Alfa Romeo Giulia Quadrifoglio-1.jpg",
        "images/cars/Alfa Romeo Giulia Quadrifoglio-2.jpg",
        "images/cars/Alfa Romeo Giulia Quadrifoglio-3.jpg",
        "images/cars/Alfa Romeo Giulia Quadrifoglio-4.jpg",
        "images/cars/Alfa Romeo Giulia Quadrifoglio-5.jpg",
        "images/cars/Alfa Romeo Giulia Quadrifoglio-6.jpg",
      ],
      hp: 505,
      top: 307,
      trans: "8-speed automatic",
      drive: "RWD",
      fuel: "Petrol",
      bags: 3,
      gen: "952 · 2016–present (Quadrifoglio)",
    },
  ),
  mk(
    91,
    "Alfa Romeo Stelvio Quadrifoglio",
    "Performance SUV",
    340,
    5,
    "Fast Italian SUV with a twin-turbocharged V6 and Q4 all-wheel drive.",
    {
      brand: "Alfa Romeo",
      img: [
        "images/cars/Alfa Romeo Stelvio Quadrifoglio-1.jpg",
        "images/cars/Alfa Romeo Stelvio Quadrifoglio-2.jpg",
        "images/cars/Alfa Romeo Stelvio Quadrifoglio-3.jpg",
        "images/cars/Alfa Romeo Stelvio Quadrifoglio-4.jpg",
        "images/cars/Alfa Romeo Stelvio Quadrifoglio-5.jpg",
        "images/cars/Alfa Romeo Stelvio Quadrifoglio-6.jpg",
      ],
      hp: 505,
      top: 283,
      trans: "8-speed automatic",
      drive: "AWD",
      fuel: "Petrol",
      bags: 4,
      gen: "949 · 2018–present (Quadrifoglio)",
    },
  ),
  mk(
    92,
    "Alfa Romeo 4C",
    "Sports coupe",
    260,
    2,
    "Lightweight carbon-tub mid-engine sports coupe with a turbocharged four-cylinder.",
    {
      brand: "Alfa Romeo",
      img: [
        "images/cars/Alfa Romeo 4C-1.jpg",
        "images/cars/Alfa Romeo 4C-2.jpg",
        "images/cars/Alfa Romeo 4C-3.jpg",
        "images/cars/Alfa Romeo 4C-4.jpg",
        "images/cars/Alfa Romeo 4C-5.jpg",
        "images/cars/Alfa Romeo 4C-6.jpg",
      ],
      hp: 237,
      top: 258,
      trans: "6-speed dual-clutch",
      drive: "RWD",
      fuel: "Petrol",
      bags: 1,
      gen: "4C · 2013–2020",
    },
  ),
];

let L = ld("rv4l", DEFAULT_L);

// CATALOG_VERSION: add 1 whenever you add NEW cars above, so browsers that already have
// saved data receive them once (cars you delete in the admin panel stay deleted).
const CATALOG_VERSION = 3;
if (ld("rv4cv", 0) !== CATALOG_VERSION) {
  DEFAULT_L.forEach((d) => {
    if (!L.some((x) => x.id === d.id)) L.push({ ...d });
  });
  sv("rv4cv", CATALOG_VERSION);
}

// Cars from this file always show this file's details, unless the admin edited them.
// Status and the "popular" (home page) choice are kept from saved data.
L = L.map((c) => {
  const d = DEFAULT_L.find((x) => x.id === c.id);
  const car = !d ? photos(c) : c.edited ? photos(c) : { ...d, st: c.st };
  car.popular = c.popular ?? (!!d && d.id <= 6); // first six are popular until changed
  return car;
});
sv("rv4l", L);

let B = ld("rv4b", []); // B = bookings
// M = messages. One conversation per booking (bid), plus a "general" one per customer (bid = 0).
//   { id, bid, uid (the customer), from: "admin" | "customer", kind: "text" | "decision" | "info" | "feedback",
//     text, fields (info requests), done (info answered), read, ts, date }
let M = ld("rv4m", []);
// Old saved messages (before replies existed) are upgraded once
M = M.map((m) =>
  m.from
    ? m
    : {
        ...m,
        from: "admin",
        kind: "decision",
        uid: (B.find((b) => b.id === m.bid) || {}).uid,
        ts: Math.floor(m.id / 1000),
        read: true,
      },
);
let S = ld("rv4s", null); // S = session (id of the logged-in user)

let T = "overview"; // T  = active admin tab
let EL = null; // EL = id of the vehicle being edited
let EU = null; // EU = id of the employee being edited
let DC = null; // DC = booking decision being written by the admin: { id, act }
let MC = null; // MC = conversation open in the admin "messages" tab (b<id> or u<id>)

// Save everything to storage
const save = () => {
  sv("rv4u", U);
  sv("rv4l", L);
  sv("rv4b", B);
  sv("rv4m", M);
  sv("rv4s", S);
};

/* ---------- 4. Utilities ---------- */

// Currently logged-in user (or undefined)
const me = () => U.find((u) => u.id === S);

// Only vehicles approved by the admin are visible to the public
const live = () => L.filter((l) => l.st === "approved");

// Which dashboard a staff member should open
const dash = (u) => (u.role === "admin" ? "admin.html" : "agent.html");

// Small pop-up message at the bottom of the screen
const toast = (t) => {
  const e = $("toast");
  if (!e) return;
  e.textContent = t;
  e.classList.add("on");
  setTimeout(() => e.classList.remove("on"), 2600);
};

// Show an error inside the element with id="er"
const er = (m) => {
  const e = $("er");
  if (e) e.textContent = m;
};

// Number of days between two dates (inclusive)
const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5) + 1;

// Coloured status label: approved / pending / completed / rejected / cancelled
const tag = (s) =>
  `<span class="tag ${s === "approved" ? "ap" : s === "pending" ? "pe" : s === "completed" ? "dn" : "rj"}">${s}</span>`;

/* ---------- Messages ---------- */

// All messages of one conversation, oldest first (bid 0 = general messages of customer cuid).
// side "a" / "c" hides the messages that admin / customer deleted from their own view.
const thread = (bid, cuid, side) =>
  M.filter(
    (m) =>
      (bid ? m.bid === bid : !m.bid && m.uid === cuid) &&
      !(side && m["del" + side]),
  ).sort((a, b) => a.ts - b.ts);

// Delete a message from ONE side only (the other person keeps their copy); gone for good when both deleted it
const delMsg = (id, side) => {
  const m = M.find((x) => x.id === id);
  if (!m || !confirm("Delete this message?")) return;
  m["del" + side] = true;
  if (m.dela && m.delc) M = M.filter((x) => x.id !== id);
  save();
  typeof render === "function" ? render() : redraw();
};

// Add a message to storage (caller runs save())
const say = (o) =>
  M.push({
    id: uid(),
    ts: Date.now(),
    date: new Date().toLocaleString(),
    read: false,
    ...o,
  });

// Number of unread messages for a user (customer: from admin, admin: from customers)
const unread = (u) =>
  !u
    ? 0
    : u.role === "customer"
      ? M.filter(
          (m) => m.uid === u.id && m.from === "admin" && !m.read && !m.delc,
        ).length
      : u.role === "admin"
        ? M.filter((m) => m.from === "customer" && !m.read && !m.dela).length
        : 0;

const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);

// Brand helpers: group Mercedes-* together and Land Rover with Range Rover
const brandOf = (v) =>
  v.brand || Object.keys(BRANDS).find((k) => v.name.startsWith(k)) || "";
const brandKey = (v) => {
  const b = brandOf(v);
  return /^Mercedes/.test(b)
    ? "Mercedes"
    : b === "Land Rover"
      ? "Range Rover"
      : b;
};

// Table builder:  h = header names, r = row HTML strings, e = "empty" text
const tb = (h, r, e) =>
  r.length
    ? `<div class="tw"><table><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${r.join("")}</table></div>`
    : `<p class="mut">${e}</p>`;
