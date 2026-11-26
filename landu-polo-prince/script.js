(function () {
  var PHONE = "243893993399";

  // Messages pré-remplis envoyés à Landu sur WhatsApp
  var MESSAGES = {
    devis: "Bonjour Landu, je voudrais un devis pour un travail.\nType de travail : \nNombre de pages : \nDate de remise : ",
    saisie: "Bonjour Landu, j'ai un document à faire saisir (saisie simple, 2 000 FC/page).\nNombre de pages environ : \nDate de remise : ",
    memoire: "Bonjour Landu, je voudrais faire saisir et mettre en forme mon mémoire (forfait 45 USD).\nFaculté / département : \nNombre de pages environ : \nDate de dépôt : ",
    travaux: "Bonjour Landu, j'ai un travail à faire saisir (rapport de stage, TP ou exposé, 10 000 FC/document).\nType de travail : \nDate de remise : ",
    cv: "Bonjour Landu, je voudrais faire mon CV et/ou ma lettre de motivation (5 000 FC/document).\nCe dont j'ai besoin : ",
    paiement: "Bonjour Landu, j'ai une question sur le paiement."
  };

  function link(key) {
    return "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(MESSAGES[key]);
  }

  // Chaque bouton/lien avec data-msg ouvre WhatsApp avec son message
  document.querySelectorAll("[data-msg]").forEach(function (a) {
    a.href = link(a.getAttribute("data-msg"));
    a.target = "_blank";
    a.rel = "noopener";
  });

  // Les boutons WhatsApp généraux ouvrent le choix du message
  var sheet = document.getElementById("wa-sheet");
  if (sheet && typeof sheet.showModal === "function") {
    document.querySelectorAll("[data-open-wa]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        sheet.showModal();
      });
    });
    sheet.querySelector(".sheet-close").addEventListener("click", function () { sheet.close(); });
    sheet.addEventListener("click", function (e) {
      if (e.target === sheet) sheet.close(); // clic hors du panneau
    });
    sheet.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { sheet.close(); });
    });
  } else {
    // Navigateur ancien : lien direct avec message de devis
    document.querySelectorAll("[data-open-wa]").forEach(function (a) {
      a.href = link("devis");
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  document.getElementById("year").textContent = new Date().getFullYear();
})();
