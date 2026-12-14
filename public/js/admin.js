(function () {
  "use strict";
  var $ = BE.$, esc = BE.esc, inr = BE.inr;
  var tabs = ["Overview", "Orders", "Enq", "Msg", "Prices", "Coupons", "Bank", "Reviews", "Growth", "Reports"];
  var ids = { Overview: "tOverview", Orders: "tOrders", Enq: "tEnq", Msg: "tMsg", Prices: "tPrices", Coupons: "tCoupons", Bank: "tBank", Reviews: "tReviews", Growth: "tGrowth", Reports: "tReports" };
  var panels = { Overview: "pOverview", Orders: "pOrders", Enq: "pEnq", Msg: "pMsg", Prices: "pPrices", Coupons: "pCoupons", Bank: "pBank", Reviews: "pReviews", Growth: "pGrowth", Reports: "pReports" };
  var couriers = [];

  function tab(name) {
    tabs.forEach(function (n) {
      $(panels[n]).hidden = n !== name;
      $(ids[n]).setAttribute("aria-selected", n === name);
    });
    if (name === "Overview") loadOverview();
    if (name === "Orders") loadOrders();
    if (name === "Reviews") loadReviews();
    if (name === "Growth") loadGrowth();
    if (name === "Reports") loadReports();
    if (name === "Enq") loadEnq();
    if (name === "Msg") loadMsg();
    if (name === "Prices") loadPrices();
    if (name === "Coupons") loadCoupons();
    if (name === "Bank") loadBank();
  }
  tabs.forEach(function (n) { $(ids[n]).addEventListener("click", function () { tab(n); }); });

  function loadStats() { /* the Overview tab shows the numbers now */ }

  function orderCard(o) {
    var items = o.items.map(function (i) { return "<li><span>" + esc(i.name) + ", " + esc(i.label) + " x " + i.qty + "</span><span>" + inr(i.price * i.qty) + "</span></li>"; }).join("");
    var canUpdate = ["paid", "packed", "shipped", "delivered"].indexOf(o.status) > -1;
    var awaiting = o.status === "awaiting_transfer";
    var opts = (awaiting ? ["awaiting_transfer", "paid"] : []).concat(["packed", "shipped", "delivered", "cancelled"]).map(function (s) {
      return '<option value="' + s + '"' + (o.status === s ? " selected" : "") + ">" + (s === "paid" && awaiting ? "Payment received in bank" : BE.statusLabel(s)) + "</option>";
    }).join("");
    return '<article class="order-card" data-id="' + esc(o.id) + '"><div class="order-top"><b>' + esc(o.id) + '</b><span class="pill ' + esc(o.status) + '">' + esc(BE.statusLabel(o.status)) + "</span></div>" +
      '<p class="muted">' + esc(BE.date(o.createdAt)) + (o.payMethod === "bank" ? " · Bank transfer" : "") + " · " + esc(o.name) + " · " + esc(o.phone) + " · " + esc(o.email) + "</p>" +
      "<p>" + esc(BE.addressText(o.address)) + "</p>" +
      '<ul class="order-items">' + items + "</ul>" +
      (o.discount ? '<div class="sum-row"><span>Discount' + (o.coupon ? " (" + esc(o.coupon) + ")" : "") + '</span><span>-' + inr(o.discount) + "</span></div>" : "") + 
      '<div class="sum-row"><span>Delivery</span><span>' + (o.shipping ? inr(o.shipping) : "Free") + '</span></div><div class="sum-row"><b>Total</b><b>' + inr(o.total) + "</b></div>" +
      (canUpdate || o.status === "pending_payment" || o.status === "payment_failed" || awaiting ? '<div class="admin-controls">' +
        '<label>Status<select data-f="status">' + opts + "</select></label>" +
        '<label>Courier<select data-f="courier"><option value="">Choose courier</option>' + couriers.map(function (c) { return '<option value="' + esc(c.id) + '"' + (o.courier === c.name ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("") + "</select></label>" +
        '<label class="grow">Tracking number<input type="text" data-f="tracking" maxlength="120" value="' + esc(o.tracking) + '"></label>' +
        '<button type="button" class="btn forest-btn small" data-save>Save</button></div>' +
        '<p class="error" data-err role="alert"></p>' : "") + "</article>";
  }
  function loadOrders() {
    var st = $("fStatus").value;
    BE.api("/api/admin/orders" + (st ? "?status=" + encodeURIComponent(st) : "")).then(function (d) {
      couriers = d.couriers || [];
      $("adminOrders").innerHTML = d.orders.length ? d.orders.map(orderCard).join("") : '<p class="muted">No orders here yet.</p>';
    });
  }
  $("fStatus").addEventListener("change", loadOrders);
  $("adminOrders").addEventListener("click", function (e) {
    if (!e.target.hasAttribute("data-save")) return;
    var card = e.target.closest(".order-card");
    var err = card.querySelector("[data-err]"); err.textContent = "";
    BE.api("/api/admin/orders/" + card.getAttribute("data-id"), {
      method: "PATCH",
      body: { status: card.querySelector("[data-f=status]").value, tracking: card.querySelector("[data-f=tracking]").value, courier: card.querySelector("[data-f=courier]").value }
    }).then(function () { loadOrders(); loadStats(); }).catch(function (x) { err.textContent = x.message; });
  });

  function loadEnq() {
    BE.api("/api/admin/enquiries").then(function (d) {
      if (!d.enquiries.length) { $("enqTable").innerHTML = '<p class="muted">No bulk enquiries yet.</p>'; return; }
      $("enqTable").innerHTML = "<table><thead><tr><th>Date</th><th>Name</th><th>Contact</th><th>Wants</th><th>City and state</th><th>Business</th><th>Notes</th><th>Status</th></tr></thead><tbody>" +
        d.enquiries.map(function (q) {
          var o = ["new", "contacted", "closed"].map(function (s) { return '<option value="' + s + '"' + (q.status === s ? " selected" : "") + ">" + s.charAt(0).toUpperCase() + s.slice(1) + "</option>"; }).join("");
          return "<tr><td>" + esc(BE.date(q.created_at)) + "</td><td>" + esc(q.name) + "</td><td>" + esc(q.phone) + (q.email ? "<br>" + esc(q.email) : "") + "</td><td>" + esc(q.product) + ", " + q.kg + " kg</td><td>" + esc(q.city) + (q.state ? ", " + esc(q.state) : "") + (q.country && q.country !== "India" ? ", " + esc(q.country) : "") + "</td><td>" + esc(q.business_type) + (q.gstin ? "<br>GST " + esc(q.gstin) : "") + "</td><td>" + esc(q.notes) + '</td><td><select data-enq="' + q.id + '" aria-label="Status">' + o + "</select></td></tr>";
        }).join("") + "</tbody></table>";
    });
  }
  $("enqTable").addEventListener("change", function (e) {
    var id = e.target.getAttribute("data-enq");
    if (id) BE.api("/api/admin/enquiries/" + id, { method: "PATCH", body: { status: e.target.value } });
  });

  function loadMsg() {
    BE.api("/api/admin/messages").then(function (d) {
      if (!d.messages.length) { $("msgTable").innerHTML = '<p class="muted">No messages yet.</p>'; return; }
      $("msgTable").innerHTML = "<table><thead><tr><th>Date</th><th>Name</th><th>Contact</th><th>Message</th><th>Status</th></tr></thead><tbody>" +
        d.messages.map(function (m) {
          var o = ["new", "done"].map(function (s) { return '<option value="' + s + '"' + (m.status === s ? " selected" : "") + ">" + (s === "new" ? "New" : "Done") + "</option>"; }).join("");
          return "<tr><td>" + esc(BE.date(m.created_at)) + "</td><td>" + esc(m.name) + "</td><td>" + esc(m.phone) + (m.email ? "<br>" + esc(m.email) : "") + "</td><td>" + esc(m.message) + '</td><td><select data-msg="' + m.id + '" aria-label="Status">' + o + "</select></td></tr>";
        }).join("") + "</tbody></table>";
    });
  }
  $("msgTable").addEventListener("change", function (e) {
    var id = e.target.getAttribute("data-msg");
    if (id) BE.api("/api/admin/messages/" + id, { method: "PATCH", body: { status: e.target.value } });
  });

  function loadPrices() {
    BE.api("/api/admin/products").then(function (d) {
      var html = '<p class="small" style="margin-bottom:14px">Products with no pack size show "Price on request" and an enquiry form. Add a pack size and price and the product becomes available to buy online.</p>';
      d.products.forEach(function (p) {
        var rows = p.variants.map(function (v) {
          return '<tr data-v="' + esc(v.id) + '"><td>' + esc(v.label) + '</td><td><input type="number" min="1" max="1000000" value="' + v.price + '" aria-label="Price in rupees"></td>' +
            '<td><label class="check"><input type="checkbox"' + (v.inStock ? " checked" : "") + '> In stock</label></td><td><button type="button" class="btn forest-btn small" data-savev>Save</button> <button type="button" class="btn outline-dark small" data-delv>Remove</button> <span class="small" data-msg role="status"></span></td></tr>';
        }).join("");
        html += '<section class="card" style="margin-bottom:18px" data-p="' + esc(p.id) + '"><h3>' + esc(p.name) + ' <span class="small">' + (p.mode === "buy" ? "Sold online" : "Price on request") + "</span></h3>" +
          (rows ? '<div class="table-scroll"><table><thead><tr><th>Pack</th><th>Price (₹)</th><th>Stock</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>" : '<p class="muted">No pack sizes yet.</p>') +
          '<div class="admin-controls" style="margin-top:12px"><label>New pack label<input type="text" data-n="label" maxlength="30" placeholder="e.g. 5 kg"></label>' +
          '<label>Weight in grams<input type="number" data-n="grams" min="50" placeholder="5000"></label><label>Price (₹)<input type="number" data-n="price" min="1" placeholder="7000"></label>' +
          '<button type="button" class="btn cherry small" data-addv>Add pack size</button></div><p class="small" data-addmsg role="status"></p></section>';
      });
      $("priceTable").innerHTML = html;
    });
  }
  $("priceTable").addEventListener("click", function (e) {
    var t = e.target;
    if (t.hasAttribute("data-savev")) {
      var tr = t.closest("tr"), msg = tr.querySelector("[data-msg]");
      BE.api("/api/admin/variants/" + tr.getAttribute("data-v"), { method: "PATCH", body: { price: tr.querySelector("input[type=number]").value, inStock: tr.querySelector("input[type=checkbox]").checked } })
        .then(function () { msg.textContent = "Saved."; }).catch(function (x) { msg.textContent = x.message; });
    } else if (t.hasAttribute("data-delv")) {
      if (t.getAttribute("data-sure") !== "1") { t.setAttribute("data-sure", "1"); t.textContent = "Click again to remove"; return; }
      BE.api("/api/admin/variants/" + t.closest("tr").getAttribute("data-v"), { method: "DELETE" }).then(loadPrices);
    } else if (t.hasAttribute("data-addv")) {
      var sec = t.closest("section"), m = sec.querySelector("[data-addmsg]");
      function f(k) { return sec.querySelector("[data-n=" + k + "]").value; }
      BE.api("/api/admin/variants", { method: "POST", body: { productId: sec.getAttribute("data-p"), label: f("label"), grams: f("grams"), price: f("price") } })
        .then(loadPrices).catch(function (x) { m.textContent = x.message; });
    }
  });

  BE.init().then(function (r) {
    if (!r.user) { location.replace("/login.html?next=" + encodeURIComponent(location.pathname)); return; }
    if (!r.user.isAdmin) { $("adminGate").innerHTML = '<div class="card"><h2>This page is for the store owner</h2><p>You are logged in as ' + esc(r.user.email) + ", which is not the owner account.</p></div>"; return; }
    $("adminGate").hidden = true; $("adminApp").hidden = false;
    loadOverview();
  });

  /* ---------- coupons and discount slabs ---------- */
  function loadBank() {
    BE.api("/api/admin/bank").then(function (d) {
      var b = d.bank;
      function f(k, label, ph) { return '<label>' + label + '<input type="text" data-b="' + k + '" maxlength="120" value="' + esc(b[k]) + '" placeholder="' + esc(ph || "") + '"></label>'; }
      $("bankPanel").innerHTML = '<section class="card"><h3>Bank transfer details</h3>' +
        '<p class="small">These details are shown to customers who choose Bank transfer at checkout, on their order page. Changes apply straight away.</p>' +
        '<label class="check"><input type="checkbox" data-b="enabled"' + (b.enabled ? " checked" : "") + '> Offer bank transfer at checkout</label>' +
        '<div class="form-grid">' + f("accountName", "Account name", "Malnad18 Global Trade") + f("accountNumber", "Account number") + f("ifsc", "IFSC code") +
        f("bankName", "Bank name") + f("branch", "Branch") + f("accountType", "Account type", "Current or Savings") + f("upi", "UPI ID (optional)", "name@bank") + "</div>" +
        '<p class="error" id="bankErr" role="alert"></p><p class="notice good" id="bankOk" hidden>Saved. Customers now see these details.</p>' +
        '<button type="button" class="btn forest-btn" id="bankSave">Save bank details</button></section>';
      $("bankSave").addEventListener("click", function () {
        var body = {};
        $("bankPanel").querySelectorAll("[data-b]").forEach(function (el) { body[el.getAttribute("data-b")] = el.type === "checkbox" ? el.checked : el.value; });
        $("bankErr").textContent = ""; $("bankOk").hidden = true;
        BE.api("/api/admin/bank", { method: "PUT", body: body }).then(function () { $("bankOk").hidden = false; })
          .catch(function (e) { $("bankErr").textContent = e.message; });
      });
    }).catch(function (e) {
      $("bankPanel").innerHTML = '<section class="card"><h3>Bank details could not load</h3><p class="error">' + esc(e.message || "Unknown error") + '</p><p class="small">If this says "Not found", the new server.js has not been uploaded yet.</p></section>';
    });
  }

  function loadCoupons() {
    BE.api("/api/admin/coupons").then(function (d) {
      var slabRows = d.slabs.map(function (s) {
        return '<tr data-slab="' + s.id + '"><td>' + inr(s.min_subtotal) + " and above</td><td>" + s.percent + '% off</td><td><button type="button" class="btn light small" data-delslab>Remove</button></td></tr>';
      }).join("");
      var rows = d.coupons.map(function (c) {
        var val = c.kind === "percent" ? c.value + "%" + (c.max_discount ? " (max " + inr(c.max_discount) + ")" : "") : inr(c.value);
        return '<tr data-coupon="' + c.id + '"><td><b>' + esc(c.code) + "</b></td><td>" + val + "</td><td>" + (c.min_subtotal ? inr(c.min_subtotal) : "None") + "</td><td>" + (c.expires_on ? esc(c.expires_on) : "No expiry") + "</td><td>" + c.used + (c.usage_limit ? " / " + c.usage_limit : "") + '</td><td><label class="check"><input type="checkbox" data-active' + (c.active ? " checked" : "") + '> Active</label></td><td><button type="button" class="btn light small" data-delcoupon>Delete</button></td></tr>';
      }).join("");
      $("couponPanel").innerHTML =
        '<section class="card" style="margin-bottom:18px"><h3>Automatic discount slabs</h3><p class="small">Customers get a percentage off automatically when their cart reaches these amounts. A customer gets the better of the slab and a coupon, never both.</p>' +
        (slabRows ? '<div class="table-scroll"><table><thead><tr><th>Cart value</th><th>Discount</th><th></th></tr></thead><tbody>' + slabRows + "</tbody></table></div>" : '<p class="muted">No slabs yet.</p>') +
        '<div class="admin-controls" id="slabForm" style="margin-top:12px"><label>Cart value from (₹)<input type="number" min="1" data-s="min" placeholder="2000"></label><label>Discount (%)<input type="number" min="1" max="90" data-s="pct" placeholder="5"></label><button type="button" class="btn cherry small" id="addSlab">Add slab</button></div><p class="small" id="slabMsg" role="status"></p></section>' +
        '<section class="card"><h3>Coupon codes</h3>' +
        (rows ? '<div class="table-scroll"><table><thead><tr><th>Code</th><th>Value</th><th>Minimum order</th><th>Expires</th><th>Used</th><th>Status</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>" : '<p class="muted">No coupons yet.</p>') +
        '<h4 style="margin-top:18px">Create a coupon</h4><div class="admin-controls" id="coupForm">' +
        '<label>Code<input type="text" data-c="code" maxlength="30" placeholder="WELCOME10"></label>' +
        '<label>Type<select data-c="kind"><option value="percent">Percentage (%)</option><option value="fixed">Fixed amount (₹)</option></select></label>' +
        '<label>Value<input type="number" min="1" data-c="value" placeholder="10"></label>' +
        '<label>Minimum order (₹, optional)<input type="number" min="0" data-c="min" placeholder="1000"></label>' +
        '<label>Maximum discount (₹, optional, for % coupons)<input type="number" min="0" data-c="cap" placeholder="500"></label>' +
        '<label>Uses allowed (optional)<input type="number" min="0" data-c="limit" placeholder="100"></label>' +
        '<label>Expires on (optional)<input type="date" data-c="exp"></label>' +
        '<button type="button" class="btn cherry small" id="addCoupon">Create coupon</button></div><p class="small" id="coupMsg" role="status"></p></section>';
    });
  }
  $("couponPanel").addEventListener("click", function (e) {
    var t = e.target;
    function cv(k) { return $("coupForm").querySelector("[data-c=" + k + "]").value; }
    if (t.id === "addCoupon") {
      BE.api("/api/admin/coupons", { method: "POST", body: { code: cv("code"), kind: cv("kind"), value: cv("value"), minSubtotal: cv("min"), maxDiscount: cv("cap"), usageLimit: cv("limit"), expiresOn: cv("exp") } })
        .then(loadCoupons).catch(function (x) { $("coupMsg").textContent = x.message; });
    } else if (t.id === "addSlab") {
      var f = $("slabForm");
      BE.api("/api/admin/slabs", { method: "POST", body: { minSubtotal: f.querySelector("[data-s=min]").value, percent: f.querySelector("[data-s=pct]").value } })
        .then(loadCoupons).catch(function (x) { $("slabMsg").textContent = x.message; });
    } else if (t.hasAttribute("data-delslab")) {
      BE.api("/api/admin/slabs/" + t.closest("tr").getAttribute("data-slab"), { method: "DELETE" }).then(loadCoupons);
    } else if (t.hasAttribute("data-delcoupon")) {
      if (t.getAttribute("data-sure") !== "1") { t.setAttribute("data-sure", "1"); t.textContent = "Click again to delete"; return; }
      BE.api("/api/admin/coupons/" + t.closest("tr").getAttribute("data-coupon"), { method: "DELETE" }).then(loadCoupons);
    }
  });
  $("couponPanel").addEventListener("change", function (e) {
    if (e.target.hasAttribute("data-active")) BE.api("/api/admin/coupons/" + e.target.closest("tr").getAttribute("data-coupon"), { method: "PATCH", body: { active: e.target.checked } });
  });

  /* ---------- overview ---------- */
  function pl(n) { return n + (n === 1 ? " order" : " orders"); }
  function loadOverview() {
    BE.api("/api/admin/overview").then(function (d) {
      var c = d.counts, max = Math.max.apply(null, d.daily.map(function (x) { return x.revenue; }).concat([1]));
      function stat(label, val, sub) { return '<div class="stat"><b>' + val + "</b>" + label + (sub ? "<small>" + sub + "</small>" : "") + "</div>"; }
      var todo = [];
      if (c.toPack) todo.push(c.toPack + " paid order" + (c.toPack > 1 ? "s" : "") + " to pack");
      if (c.awaitingTransfer) todo.push(c.awaitingTransfer + " bank transfer" + (c.awaitingTransfer > 1 ? "s" : "") + " to confirm");
      if (c.pendingReviews) todo.push(c.pendingReviews + " review" + (c.pendingReviews > 1 ? "s" : "") + " to approve");
      if (c.newEnquiries) todo.push(c.newEnquiries + " new bulk enquir" + (c.newEnquiries > 1 ? "ies" : "y"));
      if (c.newMessages) todo.push(c.newMessages + " new message" + (c.newMessages > 1 ? "s" : ""));
      $("overviewPanel").innerHTML =
        '<div class="notice-box"><b>To do</b><br>' + (todo.length ? todo.map(esc).join(" · ") : "Nothing waiting. Well done.") + "</div>" +
        '<div class="ov-grid">' + stat("Sales today", inr(d.today.revenue), pl(d.today.orders)) + stat("Last 7 days", inr(d.week.revenue), pl(d.week.orders)) + stat("Last 30 days", inr(d.month.revenue), pl(d.month.orders)) +
        stat("Email list", c.subscribers, "welcome offer sign-ups") + stat("Carts left behind", c.carts, "saved for reminders") + "</div>" +
        '<section class="card"><h3>Sales, last 14 days</h3><div class="bars-wrap"><div class="bars" role="img" aria-label="Daily sales for the last 14 days">' +
        d.daily.map(function (x) { return '<div style="height:' + Math.max(2, Math.round(x.revenue / max * 100)) + '%" title="' + esc(x.date) + ": " + inr(x.revenue) + '"><span>' + esc(x.date.slice(8)) + "</span></div>"; }).join("") + "</div></div></section>" +
        '<section class="card" style="margin-top:18px"><h3>Best sellers, last 30 days</h3>' + (d.top.length ? '<div class="table-scroll"><table><thead><tr><th>Product</th><th>Packs sold</th><th>Sales</th></tr></thead><tbody>' + d.top.map(function (t) { return "<tr><td>" + esc(t.name) + "</td><td>" + t.qty + "</td><td>" + inr(t.amount) + "</td></tr>"; }).join("") + "</tbody></table></div>" : '<p class="muted">No paid orders in the last 30 days.</p>') + "</section>" +
        '<section class="card" style="margin-top:18px"><h3>Order emails</h3><p>' + (d.mail.ready ? "Email is set up. Order emails go out automatically and a copy of each new order comes to <b>" + esc(d.mail.adminTo) + "</b>." : "Email is not set up yet, so customers get no emails. Add your email settings (see the setup notes), then send a test.") + '</p>' +
        (d.mail.ready ? '<div><button type="button" class="btn forest-btn small" id="mailTest">Send me a test email</button> <span class="small" id="mailMsg" role="status"></span></div>' : "") + "</section>";
      var mt = $("mailTest");
      if (mt) mt.addEventListener("click", function () {
        $("mailMsg").textContent = "Sending...";
        BE.api("/api/admin/mail-test", { method: "POST" }).then(function (r) { $("mailMsg").textContent = "Sent to " + r.to + ". Check your inbox."; }).catch(function (e) { $("mailMsg").textContent = e.message; });
      });
    }).catch(function (e) { $("overviewPanel").innerHTML = '<p class="error">' + esc(e.message) + "</p>"; });
  }

  /* ---------- reviews ---------- */
  function loadReviews() {
    BE.api("/api/admin/reviews").then(function (d) {
      if (!d.reviews.length) { $("reviewsPanel").innerHTML = '<p class="muted">No reviews yet. Customers can review a product from its page after logging in. Reviews from verified buyers go live at once, others wait here for your approval.</p>'; return; }
      $("reviewsPanel").innerHTML = d.reviews.map(function (r) {
        return '<article class="review" data-rv="' + r.id + '" style="margin-bottom:12px"><div class="meta"><b>' + esc(r.product) + '</b><span class="stars" style="--pct:' + r.rating * 20 + '%" role="img" aria-label="' + r.rating + ' stars"></span><span class="pill ' + (r.status === "approved" ? "paid" : r.status === "pending" ? "pending_payment" : "cancelled") + '">' + esc(r.status) + "</span>" + (r.verified ? '<span class="badge-ok">Verified buyer</span>' : "") + "</div>" +
          (r.title ? "<h3>" + esc(r.title) + "</h3>" : "") + "<p>" + esc(r.body) + '</p><div class="meta"><span>' + esc(r.name) + "</span><span>" + esc(BE.date(r.createdAt)) + '</span></div><div class="rv-actions">' +
          (r.status !== "approved" ? '<button type="button" class="btn forest-btn small" data-st="approved">Approve</button>' : '<button type="button" class="btn outline-dark small" data-st="pending">Hide</button>') +
          (r.status !== "rejected" ? '<button type="button" class="btn outline-dark small" data-st="rejected">Reject</button>' : "") + '<button type="button" class="btn light small" data-delrv>Delete</button></div></article>';
      }).join("");
    }).catch(function (e) { $("reviewsPanel").innerHTML = '<p class="error">' + esc(e.message) + "</p>"; });
  }
  $("reviewsPanel").addEventListener("click", function (e) {
    var t = e.target, card = t.closest("[data-rv]"); if (!card) return;
    var id = card.getAttribute("data-rv");
    if (t.getAttribute("data-st")) BE.api("/api/admin/reviews/" + id, { method: "PATCH", body: { status: t.getAttribute("data-st") } }).then(loadReviews);
    else if (t.hasAttribute("data-delrv")) {
      if (t.getAttribute("data-sure") !== "1") { t.setAttribute("data-sure", "1"); t.textContent = "Click again to delete"; return; }
      BE.api("/api/admin/reviews/" + id, { method: "DELETE" }).then(loadReviews);
    }
  });

  /* ---------- customers, subscribers and carts ---------- */
  function loadGrowth() {
    BE.api("/api/admin/growth").then(function (d) {
      var carts = d.carts.length ? '<div class="table-scroll"><table><thead><tr><th>Email</th><th>In the cart</th><th>Value</th><th>Last change</th><th>Reminder</th></tr></thead><tbody>' + d.carts.map(function (c) {
        return "<tr><td>" + esc(c.email) + "</td><td>" + c.items.map(function (i) { return esc(i.name) + ", " + esc(i.label) + " x " + i.qty; }).join("<br>") + "</td><td>" + inr(c.value) + "</td><td>" + esc(BE.date(c.updatedAt)) + "</td><td>" + (c.reminded ? "Sent" : "Not yet") + "</td></tr>";
      }).join("") + "</tbody></table></div>" : '<p class="muted">No saved carts. A cart is saved when a customer gives an email at checkout or is logged in. One reminder goes out after 3 hours if they do not order.</p>';
      var subs = d.subscribers.length ? '<div class="table-scroll"><table><thead><tr><th>Email</th><th>From</th><th>Date</th></tr></thead><tbody>' + d.subscribers.map(function (s) { return "<tr><td>" + esc(s.email) + "</td><td>" + esc(s.source) + "</td><td>" + esc(BE.date(s.createdAt)) + "</td></tr>"; }).join("") + "</tbody></table></div>" : '<p class="muted">No sign-ups from the welcome offer yet.</p>';
      $("growthPanel").innerHTML = '<section class="card" style="margin-bottom:18px"><h3>Carts left behind</h3>' + carts + '</section><section class="card"><h3>Welcome offer sign-ups</h3>' + subs + "</section>";
    }).catch(function (e) { $("growthPanel").innerHTML = '<p class="error">' + esc(e.message) + "</p>"; });
  }

  /* ---------- reports (CSV files for your accountant) ---------- */
  function loadReports() {
    if ($("reportsPanel").getAttribute("data-ready")) return;
    $("reportsPanel").setAttribute("data-ready", "1");
    var now = new Date(), first = new Date(now.getFullYear(), now.getMonth(), 1);
    function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    $("reportsPanel").innerHTML =
      '<section class="card" style="margin-bottom:18px"><h3>Sales and GST report</h3><p class="small">One row for every order paid in the dates you choose, with the taxable value and GST split (CGST and SGST inside Karnataka, IGST elsewhere). The GST is worked out from the rate set in your shop settings, so confirm it with your accountant. Opens in Excel.</p>' +
      '<div class="admin-controls"><label>From<input type="date" id="rFrom" value="' + iso(first) + '"></label><label>To<input type="date" id="rTo" value="' + iso(now) + '"></label><a class="btn forest-btn small" id="rDl" href="#">Download sales CSV</a></div><p class="error" id="rErr" role="alert"></p></section>' +
      '<section class="card"><h3>Customer and email list</h3><p class="small">Everyone who paid for an order and everyone who signed up for the welcome offer, with how much each customer has spent.</p><div><a class="btn forest-btn small" href="/api/admin/reports/customers.csv">Download customers CSV</a></div></section>';
    $("rDl").addEventListener("click", function (e) {
      var a = $("rFrom").value, b = $("rTo").value;
      if (!a || !b) { e.preventDefault(); $("rErr").textContent = "Choose both dates."; return; }
      $("rErr").textContent = ""; $("rDl").setAttribute("href", "/api/admin/reports/orders.csv?from=" + a + "&to=" + b);
    });
  }
})();
