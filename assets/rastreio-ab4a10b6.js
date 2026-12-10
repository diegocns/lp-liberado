// Rastreamento Google da LP (Blue Ocean, 09/12/2026).
// gtag direto: conversão de lead = todo envio do formulário (sem regra de MQL por ora).
// Só carrega o gtag.js no domínio de produção; em prévia/local apenas registra no dataLayer.
(function () {
  var AW = "AW-16880855893";
  var GA = "G-6KK075DKJ9";
  var LEAD = AW + "/tZJ8CKrc6MgdENXWtfE-"; // conversão "Lead - LP Liberado (Demonstração)"
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", AW);
  gtag("config", GA);
  if (location.hostname === "lp.liberadoapp.com") {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + AW;
    document.head.appendChild(s);
  }
  // Atribuição: guarda UTMs e IDs de clique da chegada (primeiro toque da sessão).
  var KEYS = ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","utm_adset","gclid","gbraid","wbraid","fbclid"];
  var attr = {};
  try { attr = JSON.parse(sessionStorage.getItem("lib_attr") || "{}"); } catch (e) {}
  try {
    var q = new URLSearchParams(location.search), mudou = false;
    KEYS.forEach(function (k) { var v = q.get(k); if (v && !attr[k]) { attr[k] = v.slice(0, 300); mudou = true; } });
    if (mudou) sessionStorage.setItem("lib_attr", JSON.stringify(attr));
  } catch (e) {}
  window.__attr = attr;
  window.__rt = function (ev, p) {
    p = p || {};
    try {
      if (ev === "form_open") gtag("event", "form_open", { variante: p.variante });
      else if (ev === "form_contact") gtag("event", "form_step_contact");
      else if (ev === "lead") {
        gtag("event", "generate_lead", { finalidade: p.finalidade, volume: p.volume, variante: p.variante });
        gtag("event", "conversion", { send_to: LEAD });
      }
    } catch (e) {}
  };
})();
