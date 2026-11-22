// ====== Edit the shop here ======
// Names, prices, benefits and combo contents come from the Fairy's Organic catalog.
//   blurb    one-line teaser under the product name
//   benefits short list revealed when you hover a product (and shown in its pop-up)
//   details  the longer description shown when a product is opened
//   accent   the product's own colour (hover panel, add-to-cart flight)
// Photos live in assets/products/. Prices are in rupees.

const WHATSAPP_NUMBER = "919497360195";
const INSTAGRAM_URL = "https://www.instagram.com/fairys.organics/";

// The round category pictures and the menu. `img` is the photo shown in the circle.
// Combos have their own section on the page, so they are listed separately.
const CATEGORIES = [
  { id: "all", label: "All", img: "assets/logo.png" },
  { id: "soap", label: "Herbal Soaps", img: "assets/products/aloe-soap.jpg" },
  { id: "hair", label: "Hair Care", img: "assets/products/thali-bar.jpg" },
  { id: "skin", label: "Skin Care", img: "assets/products/aloe-gel.jpg" },
  { id: "eye", label: "Eye Care", img: "assets/products/kajal.jpg" },
  { id: "lip", label: "Lip Care", img: "assets/products/tinted-balm.jpg" },
];
const COMBO_CATEGORY = { id: "combo", label: "Combo Offers", img: "assets/hero/soaps-gel.jpg" };

// Line icon shown for a product that has no photo yet (the combos).
const CATEGORY_ICONS = {
  combo: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-5-4-5-1.5S10 9 12 9zm0 0c2-4 5-4 5-1.5S14 9 12 9z"/>',
  other: '<path d="M5 19C4 11 9 5 19 5c0 10-6 15-14 14z"/><path d="M5 19l8-8"/>',
};

const PRODUCTS = [
  // ---- Herbal soaps ----
  {
    id: "aloe-soap", name: "Aloe Vera Soap", category: "soap", price: 80, accent: "#5f9b3d",
    image: "assets/products/aloe-soap.jpg",
    blurb: "Soothing, hydrating, gentle on skin.",
    benefits: ["Hydrates and soothes skin", "Leaves it soft, fresh and radiant", "Gentle on skin"],
    details: "A handmade rose-shaped bar infused with aloe vera, made for skin that wants comfort. It cleanses without stripping, so your skin feels cool, soft and fresh after every bath. A lovely everyday soap for the whole family.",
  },
  {
    id: "wine-soap", name: "Red Wine Soap", category: "soap", price: 90, accent: "#9b1c2c",
    image: "assets/products/wine-soap.jpg",
    blurb: "A rich, indulgent bar for a natural glow.",
    benefits: ["Rich in antioxidants", "Helps with anti-aging", "Gives a natural glow"],
    details: "Our most indulgent bar: handmade with red wine and shaped like a deep red rose. It lathers into a rich, pampering wash that leaves skin feeling rejuvenated and glowing. Treat yourself to a little luxury in the shower.",
  },
  {
    id: "neem-tulsi-soap", name: "Neem & Tulsi Soap", category: "soap", price: 90, accent: "#4a8a45",
    image: "assets/products/neem-tulsi-soap.jpg",
    blurb: "Two time-honoured herbs for fresh, clear skin.",
    benefits: ["Purifies and protects skin", "Helps fight pimples", "Good for everyday use"],
    details: "Neem and tulsi have been part of Indian home care for generations, and this handmade bar brings them together. It purifies and refreshes, keeping skin clean and protected. A dependable choice for skin that needs a little extra care.",
  },
  {
    id: "turmeric-soap", name: "Turmeric Soap", category: "soap", price: 80, accent: "#c98a12",
    image: "assets/products/turmeric-soap.jpg",
    blurb: "Golden turmeric for brighter-looking skin.",
    benefits: ["Brightens skin tone", "Helps reduce tan", "Helps fade dark spots"],
    details: "A sunflower-shaped bar handmade with golden turmeric, the kitchen-shelf favourite for glowing skin. Regular use helps even out your tone and soften the look of tan and dark spots. Bright, warm and wonderfully natural.",
  },
  {
    id: "charcoal-soap", name: "Activated Charcoal Soap", category: "soap", price: 80, accent: "#3a3a3a",
    image: "assets/products/charcoal-soap.jpg",
    blurb: "A deep-cleansing detox for oily, tired skin.",
    benefits: ["Deep cleanses and detoxifies", "Helps remove impurities", "Helps remove excess oil"],
    details: "A striking black rose bar handmade with activated charcoal, loved for its deep-cleansing reputation. It draws out dirt, impurities and excess oil, leaving skin clean, balanced and refreshed. Ideal after a long, dusty day.",
  },

  // ---- Hair care ----
  {
    id: "thali-bar", name: "Thali Herbal Shampoo Bar", category: "hair", price: 100, accent: "#6f9b4a",
    image: "assets/products/thali-bar.jpg",
    blurb: "A nourishing herbal bar for stronger-feeling hair.",
    benefits: ["Strengthens hair from the roots", "Helps reduce hair fall and dandruff", "Nourishes scalp, promotes growth", "Suits all hair types"],
    details: "A handmade herbal shampoo bar, made around thali. It cleanses the scalp, nourishes the roots and leaves hair feeling stronger and healthier with every wash. Suitable for all hair types.",
  },
  {
    id: "dandruff-shampoo", name: "Ayurvedic Dandruff Shampoo", category: "hair", price: 149, accent: "#8a6a45",
    image: "assets/products/dandruff-shampoo.jpg",
    blurb: "Ayurvedic herbs for a calm, flake-free scalp.",
    benefits: ["Reduces dandruff, soothes scalp", "Strengthens and nourishes hair", "Promotes healthy, shiny hair", "Suits men and women"],
    details: "A liquid shampoo enriched with Ayurvedic herbs to tackle dandruff and calm an itchy scalp. It strengthens the roots, nourishes the length and brings back natural shine. Made for both men and women.",
  },

  // ---- Skin care ----
  {
    id: "aloe-gel-50", name: "Aloe Vera Gel · 50g", category: "skin", price: 120, accent: "#4f9b8a",
    image: "assets/products/aloe-gel.jpg",
    blurb: "Cooling aloe in a carry-anywhere jar.",
    benefits: ["Deeply hydrates and refreshes skin", "Soothes sunburn and irritation", "Helps reduce acne and redness", "Natural glow, every day"],
    details: "Pure, cooling aloe vera gel in a handy 50g jar that slips into any bag. Smooth it over face and body to hydrate, calm sun-tired skin and settle redness. A light, non-sticky way to a natural glow.",
  },
  {
    id: "aloe-gel-100", name: "Aloe Vera Gel · 100g", category: "skin", price: 230, accent: "#4f9b8a",
    image: "assets/products/aloe-gel.jpg",
    blurb: "The generous jar for the whole family.",
    benefits: ["Deeply hydrates and refreshes skin", "Soothes sunburn and irritation", "Helps reduce acne and redness", "Natural glow, every day"],
    details: "The same cooling aloe vera gel in a generous 100g jar, made for daily use and for sharing. Use it after a day in the sun or as a featherlight moisturiser. Better value, more glow.",
  },

  // ---- Eye care ----
  {
    id: "kajal", name: "Herbal Kajal", category: "eye", price: 149, accent: "#1d6b43",
    image: "assets/products/kajal.jpg",
    blurb: "Traditional herbal kajal, safe for the whole family.",
    benefits: ["100% natural: no chemicals, no toxins", "Gentle and safe for kids and adults", "Smooth, easy glide for deep, rich colour", "Safe for everyday use"],
    details: "Traditionally crafted for naturally beautiful eyes. This herbal kajal glides on smoothly for deep, rich colour and is gentle enough for daily use by the whole family. Every kajal comes with one soft applicator stick, free.",
    badge: "Free Kajal Stick with every order",
  },

  // ---- Lip care ----
  {
    id: "tinted-balm", name: "Tinted Lip Balm", category: "lip", price: 149, accent: "#a3182f",
    image: "assets/products/tinted-balm.jpg",
    blurb: "Beetroot-tinted colour with daily nourishment.",
    benefits: ["Adds a natural tint", "Moisturises and protects", "Soft, smooth lips", "Daily nourishment"],
    details: "A beetroot lip balm that gives lips a soft, natural flush of colour while it nourishes. It moisturises and protects, leaving lips smooth and comfortable through the day. Pure, handcrafted and natural.",
  },
  {
    id: "plain-balm", name: "Non-Tinted Lip Balm", category: "lip", price: 149, accent: "#2f6f4a",
    image: "assets/products/plain-balm.jpg",
    blurb: "Pure beetroot care, no colour, all comfort.",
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
    details: "A Thali Herbal Shampoo Bar, our Herbal Kajal and a lip balm of your choice. Your kajal still comes with its free Kajal Stick.",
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
