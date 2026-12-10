// Envio do formulário (Blue Ocean, 09/12/2026): o n8n grava o lead na planilha "leads"
// e cria a negociação no RD Station. Só confirma ao visitante se a linha foi gravada.
(function () {
  var HOOK = "https://nutri-n8n-blueocean.hrkyv4.easypanel.host/webhook/liberado-lp-lead";
  window.__salvarLead = async function (dados) {
    var parar = new AbortController();
    var prazo = setTimeout(function () { parar.abort(); }, 20000);
    try {
      var fbp = (document.cookie.match(/(?:^|; )_fbp=([^;]*)/) || [])[1] || "";
      var corpo = Object.assign({}, window.__attr, dados, { fbp: fbp, page_url: location.href.split("#")[0].slice(0, 500) });
      var r = await fetch(HOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo), keepalive: true, signal: parar.signal });
      var resposta = await r.json();
      return { error: r.ok && resposta.ok === true ? null : true };
    } catch (e) {
      return { error: true };
    } finally {
      clearTimeout(prazo);
    }
  };
})();
