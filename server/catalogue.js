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
const QUOTE = "Price on request";
const ASK = "Send us the quantity and destination and we reply with a quoted price.";
const SPEC = "Exact specifications such as moisture, density and bean size are confirmed in writing with every quotation.";

module.exports = {
  collections: [
    { address: "coffee-powders", name: "Coffee Powder", picture: "powder",
      blurb: "Arabica and Robusta coffee powder, ready for your filter.",
      description: "Estate coffee powder from the Western Ghats of India, in two types: Arabica coffee powder (smooth, aromatic, low acidity) and Robusta coffee powder (bold, strong, full-bodied). Buy by the pack for your kitchen, or ask us for a quote in trade quantities." },

    { address: "green-coffee-beans", name: "Green Coffee Beans", picture: "bean",
      blurb: "Arabica and Robusta green coffee beans: parchment, cherry and graded lots.",
      description: "Green (unroasted) coffee beans from our estate in the Western Ghats of India, sun-dried at origin and supplied in any quantity within India and worldwide. Arabica: Plantation A and B, Peaberry, Parchment and Cherry. Robusta: Parchment, Cherry AB and Kaapi Royale. Send us the grade, quantity and destination and we reply with a quoted price." }
  ],

  products: [
    /* ---------- COFFEE POWDER ---------- */
    { id: "arabica", address: "arabica-coffee-powder", collection: "coffee-powders",
      name: "Arabica Coffee Powder", tagline: "Smooth, Aromatic & Low Acidity", label: "Ground coffee",
      about: "Arabica coffee powder with chicory added, smooth and aromatic.",
      points: [
        "Made from Arabica coffee (Coffea arabica) grown in the Western Ghats of India.",
        "Medium-dark roasted for chocolatey, nutty notes and a rich aroma.",
        "Arabica coffee powder with chicory added, for a thick, traditional filter-coffee body. Ideal for South Indian filter coffee."
      ],
      packs: [["500 g", 500, 800], ["1 kg", 1000, 1500]] },

    { id: "robusta-powder", address: "robusta-coffee-powder", collection: "coffee-powders", minKg: 1,
      name: "Robusta Coffee Powder", tagline: "Bold, Strong & Full-Bodied", label: "Ground coffee",
      about: "Robusta coffee powder with chicory added, bold and strong.",
      points: [
        "Sourced from dense, low-elevation Malnad estates for a maximum caffeine kick.",
        "Dark roasted for deep, earthy flavor and a thick, velvety crema.",
        "Robusta coffee powder with chicory added. Built for those who love an intense, strong filter coffee or milk decoction."
      ] },

    /* ---------- GREEN COFFEE BEANS: ARABICA ---------- */
    { id: "arabica-plantation-ab", address: "arabica-plantation-ab", collection: "green-coffee-beans", minKg: 1,
      name: "Arabica Plantation A and B (Green Beans)", tagline: ARABICA, label: QUOTE,
      about: "Arabica green coffee beans in the Plantation A and B grades, grown at altitude on our estate.",
      points: [
        "Arabica (Coffea arabica) green beans, sun-dried and export quality.",
        "Plantation grades are sorted by the size of the bean. We supply A and B.",
        "Supplied in any quantity, within India and worldwide. " + ASK,
        SPEC
      ] },

    { id: "arabica-peaberry", address: "arabica-peaberry", collection: "green-coffee-beans", minKg: 1,
      name: "Arabica Peaberry (Green Beans)", tagline: ARABICA, label: QUOTE,
      about: "Arabica peaberry green coffee beans, sorted out on their own.",
      points: [
        "A peaberry is a round, single bean that forms instead of the usual two flat halves.",
        "Sorted out as its own grade from our Arabica (Coffea arabica).",
        "Supplied in any quantity, within India and worldwide. " + ASK,
        SPEC
      ] },

    { id: "arabica-parchment", address: "arabica-parchment", collection: "green-coffee-beans", minKg: 1,
      name: "Arabica Parchment (Green Beans)", tagline: ARABICA, label: QUOTE,
      about: "Arabica parchment coffee from our estate, supplied in any quantity at a quoted price.",
      points: [
        "Arabica (Coffea arabica) coffee beans in parchment, dried at origin.",
        "Supplied in any quantity, within India and worldwide.",
        ASK,
        SPEC
      ] },

    { id: "arabica-cherry", address: "arabica-cherry", collection: "green-coffee-beans", minKg: 1,
      name: "Arabica Cherry (Green Beans)", tagline: ARABICA, label: QUOTE,
      about: "Arabica cherry coffee from our estate, dried whole in the fruit and supplied at a quoted price.",
      points: [
        "Arabica (Coffea arabica) coffee dried whole, in the fruit, sun-dried at origin.",
        "Supplied in any quantity, within India and worldwide.",
        ASK,
        SPEC
      ] },

    /* ---------- GREEN COFFEE BEANS: ROBUSTA ---------- */
    { id: "robusta-parchment", address: "robusta-parchment", collection: "green-coffee-beans", minKg: 1,
      name: "Robusta Parchment (Green Beans)", tagline: ROBUSTA, label: QUOTE,
      about: "Robusta parchment coffee from our estate, supplied in any quantity at a quoted price.",
      points: [
        "Robusta (Coffea canephora) coffee beans in parchment, dried at origin.",
        "Supplied in any quantity, within India and worldwide.",
        ASK,
        SPEC
      ] },

    { id: "robusta-cherry", address: "robusta-cherry", collection: "green-coffee-beans", minKg: 1,
      name: "Robusta Cherry AB (Green Beans)", tagline: ROBUSTA, label: QUOTE,
      about: "Robusta cherry coffee from our estate, dried whole in the fruit and sorted into the AB size grade.",
      points: [
        "Robusta (Coffea canephora) coffee dried whole, in the fruit, sorted into the AB size grade.",
        "Supplied in any quantity, within India and worldwide.",
        ASK,
        SPEC
      ] },

    { id: "robusta-kaapi-royale", address: "robusta-kaapi-royale", collection: "green-coffee-beans", minKg: 1,
      name: "Robusta Kaapi Royale (Green Beans)", tagline: ROBUSTA, label: QUOTE,
      about: "Our premium Robusta grade for strong, bold filter coffee.",
      points: [
        "Robusta (Coffea canephora), our premium grade for strong, bold filter coffee.",
        "Supplied in any quantity, within India and worldwide. Ask for the current specification.",
        ASK,
        SPEC
      ] }
  ]
};
