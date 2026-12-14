/*
  Extra shop features: product reviews, wishlist, order emails, abandoned-cart reminders, welcome offer,
  courier tracking, invoices data, admin overview and reports.
  (The PHP version of the shop has the same features in malnad18-app/extras.php.)
*/
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const cfg = require("./config");
const db = require("./db");
const auth = require("./auth");
const U = require("./util");
const { fail } = U;

const PAID = ["paid", "packed", "shipped", "delivered"];
const IST = 19800 * 1000;
const COURIERS = [
  { id: "delhivery", name: "Delhivery", url: "https://www.delhivery.com/track" },
  { id: "dtdc", name: "DTDC", url: "https://www.dtdc.in/tracking.asp" },
  { id: "bluedart", name: "Blue Dart", url: "https://www.bluedart.com/tracking" },
  { id: "indiapost", name: "India Post (Speed Post)", url: "https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx" },
  { id: "shiprocket", name: "Shiprocket", url: "https://shiprocket.co/tracking/{n}" },
  { id: "professional", name: "Professional Couriers", url: "https://www.tpcindia.com/" },
  { id: "other", name: "Other courier", url: "" }
];

/* ---------- small helpers ---------- */
const sqlTime = (ms) => new Date(ms).toISOString().slice(0, 19).replace("T", " ");
const parseSql = (s) => Date.parse(String(s).replace(" ", "T") + "Z");
const istDay = (s) => new Date(parseSql(s) + IST).toISOString().slice(0, 10);
let lastOrigin = "";
const origin = () => cfg.siteUrl || lastOrigin;
const escH = (v) => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function trackInfo(o) {
  const c = COURIERS.filter((x) => x.id === o.courier)[0];
  if (!c) return { courier: "", trackUrl: "" };
  let url = c.url;
  if (url.indexOf("{n}") > -1) url = o.tracking ? url.replace("{n}", encodeURIComponent(o.tracking)) : "";
  return { courier: c.name, trackUrl: url };
}

/* ---------- email ---------- */
const mailReady = () => !!(cfg.mail.brevoKey && cfg.mail.from);
function logOutbox(to, subject, html) {
  try {
    if (cfg.isProduction) { console.log("Email not sent (email is not set up yet): " + subject + " -> " + to); return; }
    const dir = process.env.DATA_DIR || path.join(__dirname, "..", "data");
    const f = path.join(dir, "outbox.log");
    try { if (fs.statSync(f).size > 1000000) fs.writeFileSync(f, ""); } catch (e) { /* no file yet */ }
    fs.appendFileSync(f, JSON.stringify({ to, subject, html }) + "\n");
  } catch (e) { /* logging only */ }
}
async function sendMail(to, subject, html) {
  if (!to) return false;
  if (!mailReady()) { logOutbox(to, subject, html); return false; }
  try {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": cfg.mail.brevoKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: cfg.mail.fromName, email: cfg.mail.from }, to: [{ email: to }], subject, htmlContent: html }),
      signal: AbortSignal.timeout(8000)
    });
    if (!r.ok) { console.error("Email failed:", r.status, (await r.text()).slice(0, 200)); return false; }
    return true;
  } catch (e) { console.error("Email failed:", e.message); return false; }
}
/* send each kind of email only once, and never let a mail problem break an order */
function once(key, to, subject, html) {
  try {
    const r = db.prepare("INSERT OR IGNORE INTO email_log (k) VALUES (?)").run(key);
    if (!r.changes) return;
    sendMail(to, subject, html).then((ok) => { if (!ok && mailReady()) { try { db.prepare("DELETE FROM email_log WHERE k=?").run(key); } catch (e) { /* ignore */ } } });
  } catch (e) { console.error("Email problem:", e.message); }
}
function layout(heading, inner, ctaUrl, ctaText) {
  return '<!doctype html><html><body style="margin:0;background:#FAF6EC;font-family:Arial,Helvetica,sans-serif;color:#1d241f">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:10px;overflow:hidden">' +
    '<tr><td style="background:#14301F;color:#FAF6EC;padding:20px 28px;font-size:20px;font-weight:bold">' + escH(cfg.brand) + "</td></tr>" +
    '<tr><td style="padding:28px"><h1 style="margin:0 0 14px;font-size:22px;color:#14301F">' + escH(heading) + "</h1>" + inner +
    (ctaUrl ? '<p style="margin:24px 0 4px"><a href="' + escH(ctaUrl) + '" style="background:#B3392B;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:99px;font-weight:bold;display:inline-block">' + escH(ctaText || "Open") + "</a></p>" : "") +
    "</td></tr>" +
    '<tr><td style="padding:16px 28px;background:#EFE8D6;font-size:12px;color:#4a4a3f">' + escH(cfg.legalName || cfg.brand) + ", " + escH(cfg.addressLines.join(", ")) + "<br>Call or WhatsApp " + escH(cfg.phone) + " &middot; " + escH(cfg.email) + "</td></tr>" +
    "</table></td></tr></table></body></html>";
}
function orderTable(o) {
  const rows = o.items.map((i) => '<tr><td style="padding:6px 0;border-bottom:1px solid #eee">' + escH(i.name) + ", " + escH(i.label) + " x " + i.qty + '</td><td align="right" style="padding:6px 0;border-bottom:1px solid #eee">' + U.inr(i.price * i.qty) + "</td></tr>").join("");
  const line = (k, v, b) => '<tr><td style="padding:4px 0' + (b ? ";font-weight:bold" : "") + '">' + k + '</td><td align="right" style="padding:4px 0' + (b ? ";font-weight:bold" : "") + '">' + v + "</td></tr>";
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">' + rows +
    line("Subtotal", U.inr(o.subtotal)) + (o.discount ? line("Discount" + (o.coupon ? " (" + escH(o.coupon) + ")" : ""), "-" + U.inr(o.discount)) : "") +
    line("Delivery", o.shipping ? U.inr(o.shipping) : "Free") + line("Total", U.inr(o.total), true) + "</table>" +
    '<p style="font-size:14px;margin:14px 0 0">Delivering to ' + escH(o.name) + ", " + escH([o.line1, o.line2, o.city + ", " + o.state + " " + o.pincode].filter(Boolean).join(", ")) + ".</p>";
}
const orderUrl = (o) => origin() + "/order.html?id=" + o.id + "&t=" + o.access_token;

function bankLines(b) {
  if (!b) return "";
  const r = (k, v) => (v ? "<tr><td style=\"padding:3px 12px 3px 0;color:#555\">" + k + "</td><td><b>" + escH(v) + "</b></td></tr>" : "");
  return '<table role="presentation" style="font-size:14px;margin:10px 0">' + r("Account name", b.accountName) + r("Account number", b.accountNumber) + r("IFSC", b.ifsc) + r("Bank", b.bankName) + r("Branch", b.branch) + r("UPI ID", b.upi) + "</table>";
}
function bankFor(bankInfo) { try { return bankInfo(); } catch (e) { return null; } }

function notifyPlaced(o, bank) {          // bank-transfer order created
  once("placed:" + o.id, o.email, "We received your order " + o.id,
    layout("Thank you, we have your order", '<p>Please send <b>' + U.inr(o.total) + "</b> by bank transfer and write <b>" + escH(o.id) + "</b> as the reference. We pack your order as soon as the money reaches our account.</p>" + bankLines(bank) + orderTable(o), orderUrl(o), "View your order"));
  once("admin-placed:" + o.id, cfg.mail.adminTo, "New bank-transfer order " + o.id + " (" + U.inr(o.total) + ")",
    layout("New order waiting for bank transfer", "<p>" + escH(o.name) + ", " + escH(o.phone) + ", " + escH(o.email) + "</p>" + orderTable(o)));
}
function notifyPaid(o) {
  once("paid:" + o.id, o.email, "Payment received for order " + o.id,
    layout("Payment received, thank you", "<p>We are packing your order from the estate. We will email you again when it ships.</p>" + orderTable(o), orderUrl(o), "View your order"));
  if (o.pay_method !== "bank") {
    once("admin-paid:" + o.id, cfg.mail.adminTo, "New paid order " + o.id + " (" + U.inr(o.total) + ")",
      layout("New paid order", "<p>" + escH(o.name) + ", " + escH(o.phone) + ", " + escH(o.email) + "</p>" + orderTable(o)));
  }
}
function notifyStatus(o, status) {
  if (status === "shipped") {
    const t = trackInfo(o);
    const trk = o.tracking ? "<p>" + (t.courier ? escH(t.courier) + ", " : "") + "tracking number <b>" + escH(o.tracking) + "</b>." + (t.trackUrl ? ' <a href="' + escH(t.trackUrl) + '">Track your parcel</a>' : "") + "</p>" : "";
    once("status:" + o.id + ":shipped", o.email, "Your order " + o.id + " is on its way",
      layout("Your order has shipped", "<p>Your parcel has left the estate and is on its way to you.</p>" + trk, orderUrl(o), "View your order"));
  } else if (status === "delivered") {
    once("status:" + o.id + ":delivered", o.email, "Your order " + o.id + " was delivered",
      layout("Delivered, enjoy", "<p>Your order has been delivered. If you like it, a short review helps other customers.</p>", origin() + "/account.html", "Write a review"));
  } else if (status === "cancelled") {
    once("status:" + o.id + ":cancelled", o.email, "Your order " + o.id + " was cancelled",
      layout("Order cancelled", "<p>Your order " + escH(o.id) + " was cancelled. If you already paid, the money returns to you as explained in our refund policy. Call us on " + escH(cfg.phone) + " if you have questions.</p>"));
  }
}

/* ---------- reviews ---------- */
function ratingMap() {
  const map = {};
  db.prepare("SELECT product_id, COUNT(*) AS c, AVG(rating) AS a FROM reviews WHERE status='approved' GROUP BY product_id").all()
    .forEach((r) => { map[r.product_id] = { avg: Math.round(Number(r.a) * 10) / 10, count: Number(r.c) }; });
  return map;
}
function welcomeOffer() {
  const c = db.prepare("SELECT * FROM coupons WHERE code=?").get(cfg.welcomeCoupon);
  if (!c || !c.active) return null;
  if (c.expires_on && c.expires_on < new Date().toISOString().slice(0, 10)) return null;
  if (c.usage_limit && c.used >= c.usage_limit) return null;
  return { code: c.code, kind: c.kind, value: c.value, minSubtotal: c.min_subtotal, maxDiscount: c.max_discount };
}

/* ---------- abandoned carts ---------- */
function cleanCartItems(items) {
  if (!Array.isArray(items)) return [];
  const seen = {}, out = [];
  items.slice(0, 20).forEach((it) => {
    const id = U.str(it && it.variantId, 60), q = Math.floor(Number(it && it.qty));
    if (!id || !(q >= 1) || seen[id]) return;
    if (!db.prepare("SELECT id FROM variants WHERE id=?").get(id)) return;
    seen[id] = 1; out.push({ variantId: id, qty: Math.min(q, cfg.maxQtyPerLine) });
  });
  return out;
}
function dropCart(email) { try { db.prepare("DELETE FROM carts WHERE email=?").run(String(email || "").toLowerCase()); } catch (e) { /* ignore */ } }
function sweepCarts() {
  if (!mailReady() && cfg.isProduction) return;
  const rows = db.prepare("SELECT * FROM carts WHERE reminded=0 AND updated_at <= ? AND updated_at >= ?").all(sqlTime(Date.now() - 3 * 3600000), sqlTime(Date.now() - 7 * 86400000));
  rows.forEach((r) => {
    let items = [];
    try { items = JSON.parse(r.items); } catch (e) { items = []; }
    const names = items.map((i) => { const v = db.prepare("SELECT v.label, p.name FROM variants v JOIN products p ON p.id=v.product_id WHERE v.id=?").get(i.variantId); return v ? v.name + ", " + v.label + " x " + i.qty : ""; }).filter(Boolean);
    db.prepare("UPDATE carts SET reminded=1 WHERE email=?").run(r.email);
    if (!names.length) return;
    sendMail(r.email, "You left something in your cart",
      layout("Your coffee is waiting", "<p>You left these in your cart:</p><ul>" + names.map((n) => "<li>" + escH(n) + "</li>").join("") + "</ul><p>We pack each order fresh from the estate. Your cart is saved, so you can finish in a minute.</p>", origin() + "/checkout.html?recover=" + r.token, "Complete my order"));
  });
}

/* ---------- csv ---------- */
function csvCell(v) {
  let t = String(v == null ? "" : v);
  if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
  return '"' + t.replace(/"/g, '""') + '"';
}
const csv = (rows) => "﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
function istRangeToUtc(from, to) {
  const okd = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d + "T00:00:00Z"));
  if (!okd(from) || !okd(to)) throw fail(400, "Choose a start date and an end date.");
  const a = Date.parse(from + "T00:00:00Z") - IST, b = Date.parse(to + "T23:59:59Z") - IST;
  if (b < a) throw fail(400, "The end date must be after the start date.");
  if (b - a > 800 * 86400000) throw fail(400, "Choose a range of up to two years.");
  return [sqlTime(a), sqlTime(b)];
}
function gstSplit(total, state) {
  const rate = cfg.gstRate || 0;
  const taxable = Math.round(total / (1 + rate / 100)), gst = total - taxable;
  if (state === cfg.shipping.homeState) { const c = Math.floor(gst / 2); return { taxable, gst, cgst: c, sgst: gst - c, igst: 0 }; }
  return { taxable, gst, cgst: 0, sgst: 0, igst: gst };
}

/* ---------- routes ---------- */
function register(app, admin, wrap, ctx) {
  const rl = auth.limit;
  app.use((req, res, next) => { if (!cfg.siteUrl && req.get("host")) lastOrigin = req.protocol + "://" + req.get("host"); next(); });

  /* reviews */
  app.get("/api/reviews/:pid", (req, res) => {
    const pid = U.str(req.params.pid, 60);
    const rows = db.prepare("SELECT * FROM reviews WHERE product_id=? AND status='approved' ORDER BY id DESC LIMIT 100").all(pid);
    const m = ratingMap()[pid] || { avg: 0, count: 0 };
    let canReview = false, mine = null;
    if (req.user) {
      const own = db.prepare("SELECT status FROM reviews WHERE product_id=? AND user_id=?").get(pid, req.user.id);
      canReview = !own; mine = own ? own.status : null;
    }
    res.json({ summary: m, canReview, mine, loggedIn: !!req.user,
      reviews: rows.map((r) => ({ id: r.id, name: r.name, rating: r.rating, title: r.title, body: r.body, verified: !!r.verified, createdAt: r.created_at })) });
  });
  app.post("/api/reviews", auth.requireUser, rl("review", 10, 3600000), wrap(async (req, res) => {
    const b = req.body || {};
    const pid = U.str(b.productId, 60), rating = Math.floor(Number(b.rating)), title = U.str(b.title, 80), body = U.str(b.body, 1000);
    const p = db.prepare("SELECT id, name FROM products WHERE id=?").get(pid);
    if (!p) throw fail(404, "We could not find that product.");
    if (!(rating >= 1 && rating <= 5)) throw fail(400, "Choose a rating from 1 to 5 stars.");
    if (body.length < 10) throw fail(400, "Write a few words about the product (at least 10 characters).");
    if (db.prepare("SELECT id FROM reviews WHERE product_id=? AND user_id=?").get(pid, req.user.id)) throw fail(409, "You have already reviewed this product.");
    const bought = db.prepare("SELECT oi.id FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.user_id=? AND oi.name=? AND o.status IN ('paid','packed','shipped','delivered') LIMIT 1").get(req.user.id, p.name);
    const status = bought ? "approved" : "pending";
    db.prepare("INSERT INTO reviews (product_id,user_id,name,rating,title,body,verified,status) VALUES (?,?,?,?,?,?,?,?)")
      .run(pid, req.user.id, U.str(req.user.name, 80).split(" ")[0] || "Customer", rating, title, body, bought ? 1 : 0, status);
    res.json({ ok: true, status });
  }));

  /* wishlist */
  app.get("/api/me/wishlist", auth.requireUser, (req, res) => {
    res.json({ ids: db.prepare("SELECT product_id FROM wishlist WHERE user_id=? ORDER BY created_at DESC, product_id").all(req.user.id).map((r) => r.product_id) });
  });
  app.post("/api/me/wishlist/:pid", auth.requireUser, (req, res) => {
    const pid = U.str(req.params.pid, 60);
    if (!db.prepare("SELECT id FROM products WHERE id=?").get(pid)) throw fail(404, "We could not find that product.");
    db.prepare("INSERT OR IGNORE INTO wishlist (user_id, product_id) VALUES (?,?)").run(req.user.id, pid);
    res.json({ ok: true });
  });
  app.delete("/api/me/wishlist/:pid", auth.requireUser, (req, res) => {
    db.prepare("DELETE FROM wishlist WHERE user_id=? AND product_id=?").run(req.user.id, U.str(req.params.pid, 60));
    res.json({ ok: true });
  });

  /* welcome offer */
  app.post("/api/subscribe", rl("subscribe", 8, 3600000), wrap(async (req, res) => {
    const email = U.cleanEmail(req.body && req.body.email);
    if (!email) throw fail(400, "Enter a valid email address.");
    const offer = welcomeOffer();
    if (!offer) throw fail(400, "This offer is not available right now.");
    db.prepare("INSERT OR IGNORE INTO subscribers (email, source) VALUES (?, 'popup')").run(email);
    const off = offer.kind === "percent" ? offer.value + "% off" : U.inr(offer.value) + " off";
    once("welcome:" + email, email, "Your " + off + " code from " + cfg.brand,
      layout("Welcome, here is your code", "<p>Use code <b style=\"font-size:18px;letter-spacing:1px\">" + escH(offer.code) + "</b> at checkout for " + off + (offer.minSubtotal ? " on orders of " + U.inr(offer.minSubtotal) + " or more" : "") + ".</p>", origin() + "/shop", "Shop now"));
    res.json({ ok: true, code: offer.code });
  }));

  /* abandoned carts */
  app.post("/api/cart/save", rl("cart", 40, 600000), wrap(async (req, res) => {
    const b = req.body || {};
    const email = req.user ? req.user.email : U.cleanEmail(b.email);
    if (!email) throw fail(400, "Enter a valid email address.");
    const items = cleanCartItems(b.items);
    if (!items.length) { dropCart(email); return res.json({ ok: true }); }
    const json = JSON.stringify(items);
    const row = db.prepare("SELECT * FROM carts WHERE email=?").get(email);
    if (!row) db.prepare("INSERT INTO carts (email, items, token) VALUES (?,?,?)").run(email, json, crypto.randomBytes(16).toString("hex"));
    else {
      let rem = row.reminded;
      if (rem && Date.now() - parseSql(row.updated_at) > 7 * 86400000) rem = 0;
      db.prepare("UPDATE carts SET items=?, updated_at=datetime('now'), reminded=? WHERE email=?").run(json, rem, email);
    }
    res.json({ ok: true });
  }));
  app.get("/api/cart/recover", rl("recover", 30, 600000), (req, res) => {
    const t = U.str(req.query.t, 64);
    const row = t ? db.prepare("SELECT items FROM carts WHERE token=?").get(t) : null;
    if (!row) throw fail(404, "That cart link has expired.");
    let items = []; try { items = JSON.parse(row.items); } catch (e) { items = []; }
    res.json({ items: cleanCartItems(items) });
  });

  /* ----- admin ----- */
  admin.get("/overview", (req, res) => {
    const nowMs = Date.now(), today = istDay(sqlTime(nowMs));
    const dayKey = (n) => new Date(nowMs + IST - n * 86400000).toISOString().slice(0, 10);
    const rows = db.prepare("SELECT total, paid_at FROM orders WHERE status IN ('paid','packed','shipped','delivered') AND paid_at >= ?").all(sqlTime(nowMs - 35 * 86400000));
    const daily = {}; for (let i = 13; i >= 0; i--) daily[dayKey(i)] = 0;
    const agg = { today: { orders: 0, revenue: 0 }, week: { orders: 0, revenue: 0 }, month: { orders: 0, revenue: 0 } };
    const weekFrom = dayKey(6), monthFrom = dayKey(29);
    rows.forEach((r) => {
      const d = istDay(r.paid_at);
      if (d === today) { agg.today.orders++; agg.today.revenue += r.total; }
      if (d >= weekFrom) { agg.week.orders++; agg.week.revenue += r.total; }
      if (d >= monthFrom) { agg.month.orders++; agg.month.revenue += r.total; }
      if (d in daily) daily[d] += r.total;
    });
    const top = db.prepare("SELECT oi.name AS name, SUM(oi.qty) AS qty, SUM(oi.price*oi.qty) AS amount FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.status IN ('paid','packed','shipped','delivered') AND o.paid_at >= ? GROUP BY oi.name ORDER BY amount DESC, oi.name LIMIT 5")
      .all(sqlTime(nowMs - 30 * 86400000)).map((r) => ({ name: r.name, qty: Number(r.qty), amount: Number(r.amount) }));
    const n = (q) => Number(db.prepare(q).get().c);
    res.json({ today: agg.today, week: agg.week, month: agg.month, top,
      daily: Object.keys(daily).map((d) => ({ date: d, revenue: daily[d] })),
      counts: {
        toPack: n("SELECT COUNT(*) c FROM orders WHERE status='paid'"),
        awaitingTransfer: n("SELECT COUNT(*) c FROM orders WHERE status='awaiting_transfer'"),
        pendingReviews: n("SELECT COUNT(*) c FROM reviews WHERE status='pending'"),
        newEnquiries: n("SELECT COUNT(*) c FROM enquiries WHERE status='new'"),
        newMessages: n("SELECT COUNT(*) c FROM messages WHERE status='new'"),
        subscribers: n("SELECT COUNT(*) c FROM subscribers"),
        carts: n("SELECT COUNT(*) c FROM carts")
      }, mail: { ready: mailReady(), adminTo: cfg.mail.adminTo } });
  });
  admin.get("/reviews", (req, res) => {
    const rows = db.prepare("SELECT r.*, p.name AS pname FROM reviews r LEFT JOIN products p ON p.id=r.product_id ORDER BY (r.status='pending') DESC, r.id DESC LIMIT 300").all();
    res.json({ reviews: rows.map((r) => ({ id: r.id, product: r.pname || r.product_id, name: r.name, rating: r.rating, title: r.title, body: r.body, verified: !!r.verified, status: r.status, createdAt: r.created_at })) });
  });
  admin.patch("/reviews/:id", (req, res) => {
    const st = U.str(req.body.status, 20);
    if (["approved", "pending", "rejected"].indexOf(st) < 0) throw fail(400, "Choose a valid status.");
    const r = db.prepare("UPDATE reviews SET status=? WHERE id=?").run(st, Number(req.params.id));
    if (!r.changes) throw fail(404, "Review not found.");
    res.json({ ok: true });
  });
  admin.delete("/reviews/:id", (req, res) => { db.prepare("DELETE FROM reviews WHERE id=?").run(Number(req.params.id)); res.json({ ok: true }); });
  admin.get("/growth", (req, res) => {
    const subs = db.prepare("SELECT email, source, created_at FROM subscribers ORDER BY id DESC LIMIT 300").all()
      .map((s) => ({ email: s.email, source: s.source, createdAt: s.created_at }));
    const carts = db.prepare("SELECT * FROM carts ORDER BY updated_at DESC LIMIT 300").all().map((c) => {
      let items = []; try { items = JSON.parse(c.items); } catch (e) { items = []; }
      let value = 0;
      const lines = items.map((i) => {
        const v = db.prepare("SELECT v.label, v.price, p.name FROM variants v JOIN products p ON p.id=v.product_id WHERE v.id=?").get(i.variantId);
        if (!v) return null; value += v.price * i.qty; return { name: v.name, label: v.label, qty: i.qty };
      }).filter(Boolean);
      return { email: c.email, items: lines, value, updatedAt: c.updated_at, reminded: !!c.reminded };
    });
    res.json({ subscribers: subs, carts });
  });
  admin.get("/reports/orders.csv", wrap(async (req, res) => {
    const [a, b] = istRangeToUtc(U.str(req.query.from, 10), U.str(req.query.to, 10));
    const rows = db.prepare("SELECT * FROM orders WHERE paid_at IS NOT NULL AND paid_at >= ? AND paid_at <= ? ORDER BY paid_at, id").all(a, b);
    const out = [["Paid date (IST)", "Order", "Customer", "State", "Payment", "Status", "Items value", "Discount", "Delivery", "Total", "Taxable value", "GST included", "CGST", "SGST", "IGST"]];
    rows.forEach((o) => {
      const g = gstSplit(o.total, o.state);
      out.push([new Date(parseSql(o.paid_at) + IST).toISOString().slice(0, 10), o.id, o.name, o.state, o.pay_method === "bank" ? "Bank transfer" : "Online", o.status, o.subtotal, o.discount || 0, o.shipping, o.total, g.taxable, g.gst, g.cgst, g.sgst, g.igst]);
    });
    res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="sales-' + U.str(req.query.from, 10) + "-to-" + U.str(req.query.to, 10) + '.csv"', "Cache-Control": "no-store" }).send(csv(out));
  }));
  admin.get("/reports/customers.csv", (req, res) => {
    const cust = db.prepare("SELECT email, MAX(name) AS name, MAX(phone) AS phone, COUNT(*) AS orders, SUM(total) AS spent FROM orders WHERE status IN ('paid','packed','shipped','delivered') GROUP BY email ORDER BY spent DESC, email").all();
    const have = {}; const out = [["Email", "Name", "Phone", "Paid orders", "Total spent", "Type"]];
    cust.forEach((c) => { have[c.email] = 1; out.push([c.email, c.name, c.phone, Number(c.orders), Number(c.spent), "Customer"]); });
    db.prepare("SELECT email FROM subscribers ORDER BY id").all().forEach((s) => { if (!have[s.email]) { have[s.email] = 1; out.push([s.email, "", "", 0, 0, "Subscriber"]); } });
    res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="customers.csv"', "Cache-Control": "no-store" }).send(csv(out));
  });
  admin.post("/mail-test", rl("mailtest", 5, 600000), wrap(async (req, res) => {
    if (!mailReady()) throw fail(400, "Email is not set up yet. Add BREVO_API_KEY and MAIL_FROM first.");
    const ok = await sendMail(cfg.mail.adminTo, "Test email from your shop", layout("It works", "<p>Order emails from " + escH(cfg.brand) + " are set up correctly.</p>"));
    if (!ok) throw fail(502, "The email service refused the message. Check the API key and that the sender address is verified in Brevo.");
    res.json({ ok: true, to: cfg.mail.adminTo });
  }));

  /* background jobs: abandoned cart reminders every 15 minutes */
  setTimeout(() => { try { sweepCarts(); } catch (e) { console.error(e.message); } }, 90 * 1000).unref();
  setInterval(() => { try { sweepCarts(); } catch (e) { console.error(e.message); } }, 15 * 60 * 1000).unref();
}

/* the welcome coupon is created once. If you delete or change it later, it stays that way. */
function init() {
  if (db.prepare("SELECT value FROM settings WHERE key='welcome_seeded'").get()) return;
  db.prepare("INSERT OR IGNORE INTO coupons (code,kind,value,min_subtotal,max_discount,usage_limit,expires_on) VALUES (?,?,?,?,?,?,?)").run(cfg.welcomeCoupon, "percent", 10, 500, 200, 0, "");
  db.prepare("INSERT INTO settings (key,value) VALUES ('welcome_seeded','1') ON CONFLICT(key) DO UPDATE SET value=excluded.value").run();
}

module.exports = { register, init, COURIERS, trackInfo, ratingMap, welcomeOffer, notifyPlaced, notifyPaid, notifyStatus, dropCart, sweepCarts, PAID, sendMail };
