// Envio do formulário (Blue Ocean): o n8n grava o lead na planilha "leads"
// e cria a negociação no RD Station. Só confirma ao visitante se a linha foi gravada.
// 17/12/2026: até 3 tentativas automáticas em falha de rede, timeout ou erro 5xx,
// id único por envio (para o n8n poder ignorar repetição) e registro de falha no GA4.
(function () {
  var HOOK = "https://nutri-n8n-blueocean.hrkyv4.easypanel.host/webhook/liberado-lp-lead";
  var ESPERAS = [0, 1500, 4000]; // ms antes de cada tentativa
  function dormir(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function novoId() {
    try { return crypto.randomUUID(); } catch (e) { return Date.now().toString(36) + Math.random().toString(36).slice(2); }
  }
  async function tentar(corpo) {
    var parar = new AbortController();
    var prazo = setTimeout(function () { parar.abort(); }, 15000);
    try {
      var r = await fetch(HOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: corpo, signal: parar.signal });
      if (r.status >= 500) return { repetir: true, motivo: "http_" + r.status };
      var resposta = await r.json().catch(function () { return {}; });
      if (r.ok && resposta.ok === true) return { ok: true };
      return { repetir: false, motivo: "http_" + r.status };
    } catch (e) {
      return { repetir: true, motivo: e && e.name === "AbortError" ? "timeout" : "rede" };
    } finally {
      clearTimeout(prazo);
    }
  }
  window.__salvarLead = async function (dados) {
    var fbp = (document.cookie.match(/(?:^|; )_fbp=([^;]*)/) || [])[1] || "";
    var corpo = JSON.stringify(Object.assign({}, window.__attr, dados, {
      fbp: fbp, page_url: location.href.split("#")[0].slice(0, 500), envio_id: novoId()
    }));
    var res = {};
    for (var i = 0; i < ESPERAS.length; i++) {
      if (ESPERAS[i]) await dormir(ESPERAS[i]);
      res = await tentar(corpo);
      if (res.ok) {
        if (i > 0) try { window.gtag && gtag("event", "lead_envio_repetido", { tentativas: i + 1 }); } catch (e) {}
        return { error: null };
      }
      if (!res.repetir) break;
    }
    try { window.gtag && gtag("event", "lead_envio_erro", { motivo: res.motivo, tentativas: Math.min(i + 1, ESPERAS.length) }); } catch (e) {}
    return { error: true };
  };
})();
