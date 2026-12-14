(function () {
  "use strict";
  var $ = BE.$, esc = BE.esc;
  var q = new URLSearchParams(location.search), id = q.get("id"), t = q.get("t") || "";
  function money(n) { return "Rs " + Number(n).toLocaleString("en-IN"); }
  function dateFull(s) { var d = new Date(String(s).replace(" ", "T") + "Z"); return isNaN(d) ? "" : d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }); }

  function draw(o, cat) {
    var s = cat.support, gst = !!s.gstin, rate = cat.gstRate || 0;
    var rows = o.items.map(function (i) { return "<tr><td>" + esc(i.name) + ", " + esc(i.label) + '</td><td class="r">' + i.qty + '</td><td class="r">' + money(i.price) + '</td><td class="r">' + money(i.price * i.qty) + "</td></tr>"; }).join("");
    var foot = '<tr><td colspan="3" class="r">Items</td><td>' + money(o.subtotal) + "</td></tr>" +
      (o.discount ? '<tr><td colspan="3" class="r">Discount' + (o.coupon ? " (" + esc(o.coupon) + ")" : "") + "</td><td>-" + money(o.discount) + "</td></tr>" : "") +
      '<tr><td colspan="3" class="r">Delivery</td><td>' + (o.shipping ? money(o.shipping) : "Free") + "</td></tr>";
    var tax = "";
    if (gst && rate > 0) {
      var taxable = Math.round(o.total / (1 + rate / 100)), g = o.total - taxable, home = o.address.state === cat.homeState;
      tax = '<tr><td colspan="3" class="r">Taxable value</td><td>' + money(taxable) + "</td></tr>" +
        (home ? '<tr><td colspan="3" class="r">CGST @ ' + rate / 2 + "%</td><td>" + money(Math.floor(g / 2)) + '</td></tr><tr><td colspan="3" class="r">SGST @ ' + rate / 2 + "%</td><td>" + money(g - Math.floor(g / 2)) + "</td></tr>"
          : '<tr><td colspan="3" class="r">IGST @ ' + rate + "%</td><td>" + money(g) + "</td></tr>");
    }
    var paid = o.status !== "cancelled" && BE.hasInvoice(o);
    $("invWrap").innerHTML =
      '<div class="inv-actions"><button type="button" class="btn forest-btn small" id="printBtn">Print or save as PDF</button><a class="btn outline-dark small" href="/order.html?id=' + esc(o.id) + (t ? "&t=" + esc(t) : "") + '">Back to order</a></div>' +
      '<article class="invoice"><div class="inv-top"><div><h1>' + (gst ? "Tax invoice" : "Invoice") + "</h1><p>Invoice no. <b>" + esc(o.id) + "</b><br>Date " + esc(dateFull(o.paidAt || o.createdAt)) + "</p></div>" +
      '<div><b>' + esc(cat.legalName || cat.brand) + "</b><br>" + esc(cat.brand) + "<br>" + s.addressLines.map(esc).join("<br>") + "<br>" + esc(s.phone) + "<br>" + esc(s.email) +
      (gst ? "<br>GSTIN " + esc(s.gstin) : "") + (s.fssai ? "<br>FSSAI " + esc(s.fssai) : "") + "</div></div>" +
      '<div class="inv-cols"><div><b>Billed and delivered to</b><br>' + esc(o.name) + "<br>" + esc(BE.addressText(o.address)) + "<br>Mobile " + esc(o.phone) + "<br>" + esc(o.email) + "</div>" +
      "<div><b>Payment</b><br>" + (o.payMethod === "bank" ? "Bank transfer" : "Online payment") + "<br>" + (paid ? "Paid" : esc(BE.statusLabel(o.status))) + "</div></div>" +
      '<div class="table-scroll"><table><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Amount</th></tr></thead><tbody>' + rows + "</tbody><tfoot>" + foot + tax +
      '<tr class="tot"><td colspan="3" class="r">Total' + (gst && rate > 0 ? " (includes GST)" : "") + "</td><td>" + money(o.total) + "</td></tr></tfoot></table></div>" +
      '<p class="small">Thank you for buying from ' + esc(cat.brand) + ". This is a computer generated invoice." + (gst ? "" : " Seller is not registered under GST.") + "</p></article>";
    $("printBtn").addEventListener("click", function () { window.print(); });
  }

  if (!id) { $("invWrap").innerHTML = '<div class="card"><h2>No order selected</h2><a class="btn cherry" href="/account.html">Go to your account</a></div>'; return; }
  BE.init().then(function (r) {
    return BE.api("/api/orders/" + encodeURIComponent(id) + (t ? "?t=" + encodeURIComponent(t) : "")).then(function (d) {
      if (!BE.hasInvoice(d.order)) { $("invWrap").innerHTML = '<div class="card"><h2>Invoice not ready</h2><p>An invoice is created once your payment is confirmed.</p><a class="btn cherry" href="/order.html?id=' + esc(id) + (t ? "&t=" + esc(t) : "") + '">Back to your order</a></div>'; return; }
      draw(d.order, r.cat);
    });
  }).catch(function (e) { $("invWrap").innerHTML = '<div class="card"><h2>We could not open this invoice</h2><p>' + esc(e.message) + '</p><a class="btn cherry" href="/account.html">Go to your account</a></div>'; });
})();
