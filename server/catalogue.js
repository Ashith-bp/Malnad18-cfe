/*
  YOUR PRODUCT CATALOGUE. This is the only file you edit to change collections and products.

  HOW TO ...
  * Remove a product:     delete its whole { ... }, block from "products" below.
  * Remove a collection:  delete its { ... }, block from "collections", and delete or move every product that is in it.
  * Add a collection:     copy a block in "collections", change the words. "address" is the web address part
                          (small letters, numbers and dashes only, for example "green-beans" gives /collections/green-beans).
  * Add a product:        copy a block in "products", change the words, and set "collection" to a collection's address.
  * Online sale:          give the product "packs". Each pack is ["name", grams, price in rupees].
  * Bulk, price on request: leave "packs" out (or write packs: []). Customers see an enquiry form instead.
  * Photo:                save a JPG named after the product address in public/assets/products/
                          (product address "arabica-peaberry" uses public/assets/products/arabica-peaberry.jpg).
  * Order on the website: products and collections appear in the same order as they are listed here.

  After you change this file, save it (and on a live site, commit it). The site updates when it restarts.
  If you make a mistake, the site refuses to start and says exactly what to fix.

  Prices here are STARTING prices. Once your shop is live you can change prices and stock from /admin.html,
  and those changes are kept.

  Keep each text inside its quote marks "like this". Do not remove the commas at the end of lines.
*/

const ARABICA = "Smooth body, rich aroma";
const ROBUSTA = "Strong body, bold taste";
const PEPPER = "Bold aroma, strong pungency";
const QUOTE = "Price on request";

module.exports = {
  collections: [
    { address: "arabica-coffee", name: "Arabica Coffee", picture: "cherry",
      blurb: "Powder with chicory, parchment and cherry.",
      description: "Arabica coffee (Coffea arabica) from the Western Ghats of India: powder with chicory added, parchment and cherry. Buy powder by the pack, or ask us for a quote on any product in any quantity, in India and worldwide." },

    { address: "robusta-coffee", name: "Robusta Coffee", picture: "bean",
      blurb: "Powder with chicory, parchment and cherry.",
      description: "Robusta coffee from the Western Ghats of India: powder with chicory added, parchment and cherry. Ask us for a quote in any quantity, in India and worldwide." },

    { address: "black-pepper", name: "Black Pepper", picture: "pepper",
      blurb: "Black pepper (Piper nigrum), sun-dried.",
      description: "Black pepper (Piper nigrum) from the Western Ghats of India, with bold aroma and strong pungency. Buy a pack for your kitchen, or ask us for a quote in any quantity, in India and worldwide." }
  ],

  products: [
    /* ---------- ARABICA ---------- */
    { id: "arabica", address: "arabica-coffee-powder", collection: "arabica-coffee",
      name: "Arabica Coffee Powder", tagline: "Smooth, Aromatic & Low Acidity", label: "Ground coffee",
      about: "Arabica coffee powder with chicory added, smooth and aromatic.",
      points: [
        "Made from Arabica coffee (Coffea arabica) grown in the Western Ghats of India.",
        "Medium-dark roasted for chocolatey, nutty notes and a rich aroma.",
        "Arabica coffee powder with chicory added, for a thick, traditional filter-coffee body. Ideal for South Indian filter coffee."
      ],
      packs: [["500 g", 500, 800], ["1 kg", 1000, 1500]] },

    { id: "arabica-coffee", address: "arabica-coffee", collection: "arabica-coffee", minKg: 10,
      name: "Arabica Coffee", tagline: "Shade-grown Arabica from high-altitude estates.", label: "Coffea arabica",
      about: "Our shade-grown Arabica coffee is cultivated under the native canopy of the Western Ghats at elevations between 3,500–5,000 feet. The cool climate, rich biodiversity, and fertile laterite soil create a smooth, aromatic cup with complex flavour notes — from citrus to chocolate undertones.",
      specs: [["Origin", "Chikmagalur, Karnataka"], ["Altitude", "3,500–5,000 ft"], ["Process", "Washed / Sun-dried"]],
      grades: [["Grade", "Form", "Processing", "Packing"],
        ["AAA", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["AA", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["A", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["AB", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["B", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["PB (Peaberry)", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["C", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["Cherry", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"]] },

    /* ---------- ROBUSTA ---------- */
    { id: "robusta-powder", address: "robusta-coffee-powder", collection: "robusta-coffee", minKg: 1,
      name: "Robusta Coffee Powder", tagline: "Bold, Strong & Full-Bodied", label: "Ground coffee",
      about: "Robusta coffee powder with chicory added, bold and strong.",
      points: [
        "Sourced from dense, low-elevation Malnad estates for a maximum caffeine kick.",
        "Dark roasted for deep, earthy flavor and a thick, velvety crema.",
        "Robusta coffee powder with chicory added. Built for those who love an intense, strong filter coffee or milk decoction."
      ] },

    { id: "robusta-coffee", address: "robusta-coffee", collection: "robusta-coffee", minKg: 10,
      name: "Robusta Coffee", tagline: "Full-bodied Robusta beans, ideal for blends.", label: "Coffea canephora",
      about: "Our Robusta coffee is grown in the Western Ghats, producing beans with a bold, full-bodied character and higher caffeine content. Ideal for espresso blends, instant coffee production, and strong brews — our Robusta delivers consistent quality with every batch.",
      specs: [["Origin", "Chikmagalur, Karnataka"], ["Altitude", "2,600–3,500 ft"], ["Process", "Washed / Sun-dried"]],
      grades: [["Grade", "Form", "Processing", "Packing"],
        ["AAA", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["AA", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["A", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["AB", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["B", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["PB (Peaberry)", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["C", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"],
        ["Kaapi Royale", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"]] },

    /* ---------- BLACK PEPPER ---------- */
    { id: "pepper", address: "black-pepper-whole", collection: "black-pepper",
      name: "Black Pepper (Piper nigrum)", tagline: "Bold, Pungent & Naturally Sun-Cured", label: "Whole dried peppercorns",
      about: "Whole black pepper (Piper nigrum), sun-dried on our estate.",
      points: [
        "Harvested at peak maturity from vines climbing our shade trees.",
        "Naturally sun-dried on clean estate yards to lock in aroma and natural essential oils.",
        "Bold, unpolished peppercorns, ideal for spice grinders, rasam and everyday seasoning."
      ],
      packs: [["500 g", 500, 800], ["1 kg", 1000, 1500]] }
  ]
};
