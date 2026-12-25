// ====== Edit the shop here ======
// Names, prices, benefits and combo contents come from the Fairy's Organic catalog.
//   blurb    one-line teaser under the product name
//   benefits short list revealed when you hover a product (and shown in its pop-up)
//   details  the longer description shown when a product is opened
//   accent   the product's own colour (hover panel, add-to-cart flight)
// Photos live in assets/products/. Prices are in rupees.

const WHATSAPP_NUMBER = "919497360195";
const INSTAGRAM_URL = "https://www.instagram.com/fairys.organic/";
const FACEBOOK_URL = "https://www.facebook.com/Fairys.Organic";
// Public GA4 Measurement ID, e.g. G-ABC1234567. Empty keeps analytics disabled.
const GOOGLE_ANALYTICS_ID = "G-Q225KD0PL6";


// Uniform, logo-green category silhouettes are shared by the circles and menu.
// Combos have their own section on the page, so they are listed separately.
const CATEGORIES = [
  { id: "all", label: "All care", img: "assets/logo.svg" },
  { id: "soap", label: "Herbal Soaps", img: "assets/products/aloe-soap.jpg" },
  { id: "hair", label: "Hair Care", img: "assets/products/thali-bar.jpg" },
  { id: "skin", label: "Skin Care", img: "assets/products/aloe-gel.jpg" },
  { id: "eye", label: "Eye Care", img: "assets/products/kajal.jpg" },
  { id: "lip", label: "Lip Care", img: "assets/products/tinted-balm.jpg" },
];

// Business details and the factual story live here alongside the catalog.
// Keep unverified certification, ingredient lists and customer counts off the site.
const SHOP_INFO = {
  announcement: "A little extra care: free applicator with every kajal",
  shipping: "India: delivery is ₹80 for orders below 500g. At 500g or more, and for orders outside India, we confirm availability and delivery on WhatsApp before payment.",
  storyTitle: "My family was my first inspiration.",
  story: [
    "Fairy’s Organic began at home. I started making soap for my family and children because I wanted to understand the ingredients in the products we used each day.",
    "During the COVID lockdown, I had more time to learn. I explored soapmaking and the choices behind a formula, from the ingredients to how each bar should feel in everyday use.",
    "Friends tried what I made and asked for more. They shared the products with others, and one conversation at a time, a personal project grew into a small business.",
    "Today I continue to make handmade care products with the same family-first intention: thoughtfully chosen ingredients, clear product details, and an honest conversation when you have questions.",
    "If you want to know more about an ingredient or its sourcing for a particular product, message me before ordering. I’ll share the details I can confirm.",
    "Every message and order supports a woman-led small business. Thank you for making this little family idea part of your own everyday care."
],
  socialMessage: "When you shop here, you’re supporting a woman-led small business. Every order is a part of my journey, and I’m happy you’re here."
};

// Structured choices prevent an incomplete combo request at checkout.
const COMBO_CHOICES = {
  "daily-bath": ["soap", "soap", "soap"],
  "hair-bath": ["soap", "soap"],
  "self-care": ["lip"],
  "bath-skin": ["soap", "soap"],
  "complete-care": ["soap", "soap", "lip"]
};
const COMBO_CATEGORY = { id: "combo", label: "Combo Offers", img: "assets/hero/soaps-gel.jpg" };

// Line icon shown for a product that has no photo yet (the combos).
const CATEGORY_ICONS = {
  combo: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-5-4-5-1.5S10 9 12 9zm0 0c2-4 5-4 5-1.5S14 9 12 9z"/>',
  other: '<path d="M5 19C4 11 9 5 19 5c0 10-6 15-14 14z"/><path d="M5 19l8-8"/>',
};

// Filled, single-colour icons. Real product photographs remain in the catalog.
const CATEGORY_SILHOUETTES = {
  all: '<path d="M31 56V31h3v25zM31 39C13 40 9 27 11 15c14 1 25 10 20 24ZM34 31C30 14 42 6 55 8c0 14-8 24-21 23Z"/>',
  soap: '<rect x="8" y="23" width="48" height="29" rx="13"/><path d="M20 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm14 2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-4a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"/><path d="M26 45c-3-9 3-15 14-15-1 11-6 17-14 15Z" fill="var(--category-ground)"/>',
  hair: '<path d="M16 7h7v12h3V7h5v12h3V7h5v12h3V7h6v32c0 8-6 14-14 14h-4v7h-8V36h8c4 0 7-3 7-7H16V7Z"/>',
  skin: '<path d="M20 7h24v8H20zM14 19h36a4 4 0 0 1 4 4v27a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7V23a4 4 0 0 1 4-4Z"/><path d="M31 28c-4 7-8 11-8 15a9 9 0 0 0 18 0c0-4-5-10-10-15Z" fill="var(--category-ground)"/>',
  eye: '<path fill-rule="evenodd" d="M3 33c8-12 18-19 29-19s21 7 29 19c-8 12-18 19-29 19S11 45 3 33Zm13 0c5-6 10-9 16-9s11 3 16 9c-5 6-10 9-16 9s-11-3-16-9Z"/><circle cx="32" cy="33" r="8"/><path d="m9 19 5-4 6 8-5 4Zm20-11h6v10h-6Zm21 7 5 4-6 8-5-4Z"/>',
  lip: '<path d="M5 31c8-7 14-14 21-14 3 0 5 2 6 4 2-2 4-4 7-4 7 0 13 7 20 14-9 13-17 20-27 20S14 44 5 31Z"/><path d="M15 32c11 4 23 4 34 0-10 1-13-2-17-2s-8 3-17 2Z" fill="var(--category-ground)"/>',
  combo: '<path d="M9 27h21v29H15a6 6 0 0 1-6-6V27Zm25 0h21v23a6 6 0 0 1-6 6H34V27ZM6 18h24v6H6zm28 0h24v6H34zM30 18C12 19 13 4 21 5c6 0 10 8 11 13h-5c-1-5-3-9-6-9-4 0-2 5 9 5v4Zm4 0C52 19 51 4 43 5c-6 0-10 8-11 13h5c1-5 3-9 6-9 4 0 2 5-9 5v4Z"/>'
};

// States and union territories are both available for Indian delivery addresses.
const INDIA_STATES = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal"];
const INDIA_UNION_TERRITORIES = ["Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry"];

const PRODUCTS = [
  // ---- Herbal soaps ----
  {
    id: "aloe-soap", name: "Aloe Vera Soap", category: "soap", price: 80, accent: "#5f9b3d",
    image: "assets/products/aloe-soap.jpg",
    size: "100g",
    blurb: "Soothes & hydrates",
    benefits: ["Hydrates and soothes skin", "Leaves it soft, fresh and radiant", "Gentle on skin"],
    details: "A handmade rose-shaped bar infused with aloe vera, made for skin that wants comfort. It cleanses without stripping, so your skin feels cool, soft and fresh after every bath. A lovely everyday soap for the whole family.",
  },
  {
    id: "wine-soap", name: "Red Wine Soap", category: "soap", price: 90, accent: "#9b1c2c",
    image: "assets/products/wine-soap.jpg",
    size: "100g",
    blurb: "A natural glow",
    benefits: ["Rich in antioxidants", "Helps with anti-aging", "Gives a natural glow"],
    details: "Our most indulgent bar: handmade with red wine and shaped like a deep red rose. It lathers into a rich, pampering wash that leaves skin feeling rejuvenated and glowing. Treat yourself to a little luxury in the shower.",
  },
  {
    id: "neem-tulsi-soap", name: "Neem & Tulsi Soap", category: "soap", price: 90, accent: "#4a8a45",
    image: "assets/products/neem-tulsi-soap.jpg",
    size: "100g",
    blurb: "Herbal freshness",
    benefits: ["Purifies and protects skin", "Helps fight pimples", "Good for everyday use"],
    details: "Neem and tulsi have been part of Indian home care for generations, and this handmade bar brings them together. It purifies and refreshes, keeping skin clean and protected. A dependable choice for skin that needs a little extra care.",
  },
  {
    id: "turmeric-soap", name: "Turmeric Soap", category: "soap", price: 80, accent: "#c98a12",
    image: "assets/products/turmeric-soap.jpg",
    size: "100g",
    blurb: "Golden daily care",
    benefits: ["Brightens skin tone", "Helps reduce tan", "Helps fade dark spots"],
    details: "A sunflower-shaped bar handmade with golden turmeric, the kitchen-shelf favourite for glowing skin. Regular use helps even out your tone and soften the look of tan and dark spots. Bright, warm and wonderfully natural.",
  },
  {
    id: "charcoal-soap", name: "Activated Charcoal Soap", category: "soap", price: 80, accent: "#3a3a3a",
    image: "assets/products/charcoal-soap.jpg",
    size: "100g",
    blurb: "A deep clean",
    benefits: ["Deep cleanses and detoxifies", "Helps remove impurities", "Helps remove excess oil"],
    details: "A striking black rose bar handmade with activated charcoal, loved for its deep-cleansing reputation. It draws out dirt, impurities and excess oil, leaving skin clean, balanced and refreshed. Ideal after a long, dusty day.",
  },

  // ---- Hair care ----
  {
    id: "thali-bar", name: "Thali Herbal Shampoo Bar", category: "hair", price: 100, accent: "#6f9b4a",
    image: "assets/products/thali-bar.jpg",
    size: "100g",
    blurb: "Herbal hair care",
    benefits: ["Strengthens hair from the roots", "Helps reduce hair fall and dandruff", "Nourishes scalp, promotes growth", "Suits all hair types"],
    details: "A handmade herbal shampoo bar, made around thali. It cleanses the scalp, nourishes the roots and leaves hair feeling stronger and healthier with every wash. Suitable for all hair types.",
  },
  {
    id: "dandruff-shampoo", name: "Ayurvedic Dandruff Shampoo", category: "hair", price: 149, accent: "#8a6a45",
    image: "assets/products/dandruff-shampoo.jpg",
    size: "100ml",
    blurb: "A calmer scalp",
    benefits: ["Reduces dandruff, soothes scalp", "Strengthens and nourishes hair", "Promotes healthy, shiny hair", "Suits men and women"],
    details: "A liquid shampoo enriched with Ayurvedic herbs to tackle dandruff and calm an itchy scalp. It strengthens the roots, nourishes the length and brings back natural shine. Made for both men and women.",
  },

  // ---- Skin care ----
  {
    id: "aloe-gel-50", name: "Aloe Vera Gel · 50g", category: "skin", price: 120, accent: "#4f9b8a",
    image: "assets/products/aloe-gel.jpg",
    size: "50g",
    blurb: "Cooling daily care",
    benefits: ["Deeply hydrates and refreshes skin", "Soothes sunburn and irritation", "Helps reduce acne and redness", "Natural glow, every day"],
    details: "Pure, cooling aloe vera gel in a handy 50g jar that slips into any bag. Smooth it over face and body to hydrate, calm sun-tired skin and settle redness. A light, non-sticky way to a natural glow.",
  },
  {
    id: "aloe-gel-100", name: "Aloe Vera Gel · 100g", category: "skin", price: 230, accent: "#4f9b8a",
    image: "assets/products/aloe-gel.jpg",
    size: "100g",
    blurb: "More cooling care",
    benefits: ["Deeply hydrates and refreshes skin", "Soothes sunburn and irritation", "Helps reduce acne and redness", "Natural glow, every day"],
    details: "The same cooling aloe vera gel in a generous 100g jar, made for daily use and for sharing. Use it after a day in the sun or as a featherlight moisturiser. Better value, more glow.",
  },

  // ---- Eye care ----
  {
    id: "kajal", name: "Herbal Kajal", category: "eye", price: 149, accent: "#1d6b43",
    image: "assets/products/kajal.jpg",
    size: "5g",
    blurb: "Deep herbal colour",
    benefits: ["100% natural: no chemicals, no toxins", "Gentle and safe for kids and adults", "Smooth, easy glide for deep, rich colour", "Safe for everyday use"],
    details: "Traditionally crafted for naturally beautiful eyes. This herbal kajal glides on smoothly for deep, rich colour and is gentle enough for daily use by the whole family. Every kajal comes with one soft applicator stick, free.",
    badge: "Free applicator with every kajal",
  },

  // ---- Lip care ----
  {
    id: "tinted-balm", name: "Tinted Lip Balm", category: "lip", price: 149, accent: "#a3182f",
    image: "assets/products/tinted-balm.jpg",
    size: "25g",
    blurb: "A beetroot tint",
    benefits: ["Adds a natural tint", "Moisturises and protects", "Soft, smooth lips", "Daily nourishment"],
    details: "A beetroot lip balm that gives lips a soft, natural flush of colour while it nourishes. It moisturises and protects, leaving lips smooth and comfortable through the day. Pure, handcrafted and natural.",
  },
  {
    id: "plain-balm", name: "Non-Tinted Lip Balm", category: "lip", price: 149, accent: "#2f6f4a",
    image: "assets/products/plain-balm.jpg",
    size: "25g",
    blurb: "Comfort, no tint",
    benefits: ["Deeply nourishes", "Prevents dryness", "Perfect for daily use", "Keeps lips soft and healthy"],
    details: "The clear, colour-free version of our beetroot lip balm. It deeply nourishes, prevents dryness and keeps lips soft and healthy, with nothing but pure, natural care. Perfect to keep in your pocket for daily use.",
  },

  // ---- Combo offers (savings are as printed in the catalog) ----
  {
    id: "daily-bath", name: "Daily Bath Combo", category: "combo", price: 229, save: 41,
    blurb: "Any three soaps, one happy price.",
    details: "Pick any three handmade soaps from the range and enjoy them together at a combo price.",
    includes: "Any 3 soaps", needNote: "Which 3 soaps?",
  },
  {
    id: "hair-bath", name: "Hair + Bath Combo", category: "combo", price: 239, save: 41,
    blurb: "A fresh start from hair to skin.",
    details: "One Thali Herbal Shampoo Bar plus any two soaps of your choice, in one combo.",
    includes: "1 Thali Shampoo Bar + any 2 soaps", needNote: "Which 2 soaps?",
  },
  {
    id: "self-care", name: "Self-Care Combo", category: "combo", price: 349, save: 49,
    blurb: "Hair, eyes and lips in one bundle.",
    details: "A Thali Herbal Shampoo Bar, our Herbal Kajal and a lip balm of your choice. Your kajal still comes with its free applicator stick.",
    includes: "Thali Shampoo Bar + Kajal + any 1 lip balm", needNote: "Which lip balm: tinted or non-tinted?",
  },
  {
    id: "bath-skin", name: "Bath & Skin Combo", category: "combo", price: 359, save: 51,
    blurb: "Two soaps and a jar of aloe gel.",
    details: "Any two soaps of your choice with a 100g Aloe Vera Gel, for a full bath-and-skin routine.",
    includes: "Any 2 soaps + Aloe Vera Gel (100g)", needNote: "Which 2 soaps?",
  },
  {
    id: "hair-care", name: "Hair Care Combo", category: "combo", price: 319, save: 30,
    blurb: "Two shampoo bars plus the dandruff shampoo.",
    details: "Two Thali Herbal Shampoo Bars and one Ayurvedic Dandruff Shampoo, a complete hair care set.",
    includes: "2 Thali Shampoo Bars + Dandruff Shampoo",
  },
  {
    id: "complete-care", name: "Complete Natural Care Combo", category: "combo", price: 899, save: 158,
    blurb: "The whole Fairy's Organic routine in one order.",
    details: "Two soaps, two Thali Shampoo Bars, a Herbal Kajal, a lip balm, a 100g Aloe Vera Gel and an Ayurvedic Dandruff Shampoo. Everything you need, head to toe.",
    includes: "2 soaps + 2 Thali Shampoo Bars + Kajal + lip balm + Aloe Gel (100g) + Dandruff Shampoo",
    needNote: "Which 2 soaps and which lip balm?",
  },
];
