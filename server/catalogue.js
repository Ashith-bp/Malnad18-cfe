/*
  YOUR PRODUCT CATALOGUE. This is the only file you edit to change collections and products.

  HOW TO ...
  * Remove a product:     delete its whole { ... }, block from "products" below.
  * Remove a collection:  delete its { ... }, block from "collections", and delete or move every product that is in it.
  * Add a collection:     copy a block in "collections", change the words. "address" is the web address part
                          (small letters, numbers and dashes only, for example "green-coffee-beans" gives /collections/green-coffee-beans).
  * Add a product:        copy a block in "products", change the words, and set "collection" to a collection's address.
  * Online sale:          give the product "packs". Each pack is ["name", grams, price in rupees].
  * Bulk, price on request: leave "packs" out (or write packs: []). Customers see an enquiry form instead.
  * International crops:  the "exportProducts" list at the bottom feeds the International section (Arabica, Robusta, Black pepper pages and grade tables).
  * Details table:        "specs" is a list of ["Label", "Value"] rows shown under Details on the product page.
  * Photo:                save a JPG named after the product address in public/assets/products/
                          (product address "arabica-parchment" uses public/assets/products/arabica-parchment.jpg).
  * Order on the website: products and collections appear in the same order as they are listed here.

  After you change this file, save it (and on a live site, commit it). The site updates when it restarts.
  If you make a mistake, the site refuses to start and says exactly what to fix.

  Prices here are STARTING prices. Once your shop is live you can change prices and stock from /admin.html,
  and those changes are kept.

  Keep each text inside its quote marks "like this". Do not remove the commas at the end of lines.
*/

module.exports = {
  collections: [
    { address: "coffee-powder", name: "Coffee Powder", picture: "powder",
      blurb: "Arabica and Robusta, ground and packed for your filter.",
      description: "Coffee powder from our estate in the Western Ghats, in two types: Arabica for a smooth, aromatic cup and Robusta for a strong, bold one. Buy 500 g and 1 kg packs online with delivery across India. Looking for green, roasted or bulk coffee? See our international supply." }
  ],

  products: [
    { id: "arabica", address: "arabica-coffee-powder", collection: "coffee-powder", name: "Arabica Coffee Powder", tagline: "Smooth, Aromatic & Low Acidity", label: "Coffee powder", about: "Arabica coffee powder with chicory added, smooth and aromatic.",
      points: [
        "Made from Arabica coffee (Coffea arabica) grown in the Western Ghats of India.",
        "Medium-dark roasted for chocolatey, nutty notes and a rich aroma.",
        "Arabica coffee powder with chicory added, for a thick, traditional filter-coffee body. Ideal for South Indian filter coffee."
      ],
      specs: [
        ["Type", "Arabica (Coffea arabica)"],
        ["Roast", "Medium-dark"],
        ["Blend", "Coffee with chicory added"],
        ["Taste", "Smooth body, rich aroma, low acidity"],
        ["Best for", "South Indian filter coffee and milk coffee"],
        ["Pack sizes", "500 g and 1 kg"],
        ["Origin", "Chikkamagalur, Western Ghats, Karnataka, India"],
        ["Storage", "Airtight container, cool and dry"],
        ["Bulk supply", "Larger quantities on request"]
      ],
      packs: [["500 g", 500, 800], ["1 kg", 1000, 1500]] },

    { id: "robusta-powder", address: "robusta-coffee-powder", collection: "coffee-powder", name: "Robusta Coffee Powder", tagline: "Bold, Strong & Full-Bodied", label: "Coffee powder", about: "Robusta coffee powder with chicory added, bold and strong.",
      points: [
        "Sourced from dense, low-elevation Malnad estates for a maximum caffeine kick.",
        "Dark roasted for deep, earthy flavor and a thick, velvety crema.",
        "Robusta coffee powder with chicory added. Built for those who love an intense, strong filter coffee or milk decoction."
      ],
      specs: [
        ["Type", "Robusta (Coffea canephora)"],
        ["Roast", "Dark"],
        ["Blend", "Coffee with chicory added"],
        ["Taste", "Strong body, bold, earthy taste"],
        ["Best for", "Strong filter coffee and milk decoction"],
        ["Pack sizes", "500 g and 1 kg"],
        ["Origin", "Chikkamagalur, Western Ghats, Karnataka, India"],
        ["Storage", "Airtight container, cool and dry"],
        ["Bulk supply", "Larger quantities on request"]
      ],
      packs: [["500 g", 500, 700], ["1 kg", 1000, 1300]] }
  ],

  /* ---------- INTERNATIONAL: the three crops we export ---------- */
  exportProducts: [
    {
      address: "arabica",
      name: "Arabica Coffee",
      latin: "Coffea arabica",
      picture: "/assets/export/arabica-beans.jpg",
      tagline: "Shade-grown, smooth and aromatic",
      summary: "Shade-grown under the native canopy of the Western Ghats. Smooth, aromatic, with notes from citrus to chocolate.",
      about: "Our shade-grown Arabica coffee is cultivated under the native canopy of the Western Ghats at elevations between 3,500–5,000 feet. The cool climate, rich biodiversity, and fertile laterite soil create a smooth, aromatic cup with complex flavour notes — from citrus to chocolate undertones.",
      facts: [["Origin", "Chikmagalur, Karnataka"], ["Altitude", "3,500–5,000 ft"], ["Process", "Washed / Sun-dried"]],
      columns: ["Grade", "Form", "Processing", "Packing"],
      grades: [["AAA", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["AA", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["A", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["AB", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["B", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["PB (Peaberry)", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["C", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["Cherry", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"]],
      gradeNames: ["AAA", "AA", "A", "AB", "B", "PB (Peaberry)", "C", "Cherry"],
      forms: ["Green", "Roasted", "Ground"],
    },
    {
      address: "robusta",
      name: "Robusta Coffee",
      latin: "Coffea canephora",
      picture: "/assets/export/robusta.jpg",
      tagline: "Bold, full-bodied, higher caffeine",
      summary: "Grown in the Western Ghats for a bold, full-bodied cup and higher caffeine. Made for espresso blends and instant coffee.",
      about: "Our Robusta coffee is grown in the Western Ghats, producing beans with a bold, full-bodied character and higher caffeine content. Ideal for espresso blends, instant coffee production, and strong brews — our Robusta delivers consistent quality with every batch.",
      facts: [["Origin", "Chikmagalur, Karnataka"], ["Altitude", "2,600–3,500 ft"], ["Process", "Washed / Sun-dried"]],
      columns: ["Grade", "Form", "Processing", "Packing"],
      grades: [["AAA", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["AA", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["A", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["AB", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["B", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["PB (Peaberry)", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["C", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"], ["Kaapi Royale", "Green / Roasted / Ground", "Machine cleaning & sorting", "10kg / 25kg / 50kg / Custom"]],
      gradeNames: ["AAA", "AA", "A", "AB", "B", "PB (Peaberry)", "C", "Kaapi Royale"],
      forms: ["Green", "Roasted", "Ground"],
    },
    {
      address: "black-pepper",
      name: "Black Pepper",
      latin: "Piper nigrum",
      picture: "/assets/export/black-pepper.jpg",
      tagline: "Bold aroma, pungent heat",
      summary: "Hand-picked at peak maturity from the laterite soils of Chikmagalur and traditionally sun-dried.",
      about: "Our black pepper is sourced from the rich laterite soils of Chikmagalur in the Western Ghats. Hand-picked at peak maturity and traditionally sun-dried, each peppercorn delivers bold aroma, pungent heat, and complex flavour — the hallmark of premium Indian pepper.",
      facts: [["Origin", "Chikmagalur, Karnataka"], ["Altitude", "2,600–5,000 ft"], ["Processing", "Sun-dried, Machine sorted"]],
      columns: ["Specialty Grade", "Size", "Density", "Processing", "Packing"],
      grades: [["Garbled", "11.25mm / 11.5mm / 11.75mm", "500GL / 550GL / 580GL / 600GL", "Machine sorting & cleaning, Sun-dried", "10kg / 25kg / 50kg / Custom"], ["Ungarbled", "11.25mm / 11.5mm / 11.75mm", "500GL / 550GL / 580GL / 600GL", "Machine sorting & cleaning, Sun-dried", "10kg / 25kg / 50kg / Custom"]],
      gradeNames: ["Garbled", "Ungarbled"],
      forms: [],
    }
  ]
};
