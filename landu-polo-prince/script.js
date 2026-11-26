(function () {
  var PHONE = "243893993399";
  var RATE = 2500; // taux indicatif implicite dans l'offre CV : 5 000 FC = 2 USD

  var SERVICES = {
    saisie:  { label: "Saisie simple",           unit: "page(s)",     qtyLabel: "Nombre de pages",     fc: 2000,  usd: null, qty: true },
    memoire: { label: "Mémoire complet",         unit: "",            qtyLabel: "",                    fc: null,  usd: 45,   qty: false },
    travaux: { label: "Travaux & rapports",      unit: "document(s)", qtyLabel: "Nombre de documents", fc: 10000, usd: null, qty: true },
    cv:      { label: "CV & lettre de motivation", unit: "document(s)", qtyLabel: "Nombre de documents", fc: 5000, usd: null, qty: true }
  };

  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return n.toLocaleString("fr-FR").replace(/ | /g, " "); };

  // Menu mobile
  var burger = document.querySelector(".burger"), nav = $("nav");
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  });

  $("year").textContent = new Date().getFullYear();

  // Estimation
  var service = $("service"), qty = $("qty");

  function compute() {
    var s = SERVICES[service.value];
    var q = Math.max(1, Math.min(500, parseInt(qty.value, 10) || 1));
    $("qty-field").style.display = s.qty ? "" : "none";
    $("qty-label").textContent = s.qtyLabel;
    var main, note;
    if (service.value === "memoire") {
      main = "45 USD";
      note = "Forfait jusqu'à 60 pages · paiement par tranche possible";
    } else {
      var fc = s.fc * q;
      main = fmt(fc) + " FC";
      note = "Soit environ " + fmt(Math.round(fc / RATE * 100) / 100).replace(",", ",") + " USD";
      if (service.value === "cv" && q === 1) note = "ou 2 USD";
    }
    $("estimate").textContent = main;
    $("estimate-note").textContent = note;
    return { s: s, q: q, main: main };
  }

  service.addEventListener("change", compute);
  qty.addEventListener("input", compute);
  compute();

  function makeRef() {
    var d = new Date(), a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "";
    for (var i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)];
    return "LPP-" + String(d.getDate()).padStart(2, "0") + String(d.getMonth() + 1).padStart(2, "0") + "-" + s;
  }

  $("quote-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var r = compute();
    var name = $("name").value.trim(), fac = $("fac").value.trim(), msg = $("msg").value.trim();
    var ref = makeRef();
    var lines = ["Bonjour Landu,", "", "Référence : " + ref];
    lines.push("Je souhaite un devis pour : " + r.s.label + (r.s.qty ? " (" + r.q + " " + r.s.unit + ")" : "") + ".");
    lines.push("Estimation affichée : " + r.main + ".");
    if (name) lines.push("Nom : " + name);
    if (fac) lines.push("Faculté / promotion : " + fac);
    if (msg) lines.push("Précisions : " + msg);
    lines.push("", "Merci !");
    window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
  });
})();
