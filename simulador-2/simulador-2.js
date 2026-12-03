/* Lutz Capital — Simulador 2 (formulário único ao lado do vídeo) */
(() => {
  "use strict";

  // ---- Configuração ----
  const WHATSAPP = "5551989270882";
  // Opcional: URL de um webhook (CRM, RD Station, Make/Zapier, planilha) que recebe o lead em JSON.
  const LEAD_WEBHOOK = "";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Vídeo: toca ao clicar
  $$("[data-video]").forEach((card) => {
    const video = $("video", card);
    $(".vcard__play", card).addEventListener("click", () => {
      card.classList.add("is-playing");
      video.controls = true;
      video.play();
    });
    video.addEventListener("ended", () => { card.classList.remove("is-playing"); video.controls = false; video.load(); });
  });

  const form = $("#sim2");
  const val = (name) => {
    const el = form.elements[name];
    return (el && el.value) || "";
  };

  // Pré-seleção por URL: /simulador-2?tipo=imovel (útil em anúncios)
  const map = { carro: "Carro", moto: "Moto", imovel: "Imóvel", patrimonio: "Patrimônio" };
  const pre = (new URLSearchParams(location.search).get("tipo") || "").toLowerCase();
  if (map[pre]) {
    const r = $(`input[name="tipo"][value="${map[pre]}"]`);
    if (r) r.checked = true;
  }

  // Máscara de WhatsApp
  const tel = form.elements.whatsapp;
  tel.addEventListener("input", () => {
    const d = tel.value.replace(/\D/g, "").slice(0, 11);
    let out = d;
    if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 6) out = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    tel.value = out;
  });

  const checks = {
    tipo: (v) => !!v,
    credito: (v) => !!v,
    parcela: (v) => !!v,
    nome: (v) => v.trim().length >= 2,
    whatsapp: (v) => v.replace(/\D/g, "").length >= 10,
    cidade: (v) => v.trim().length >= 2,
  };
  const box = (k) => (k === "tipo" ? $('[data-q="tipo"]') : form.elements[k].closest(".field"));
  const clear = (k) => box(k).classList.remove("is-invalid");
  $$('input[name="tipo"]').forEach((r) => r.addEventListener("change", () => clear("tipo")));
  ["credito", "parcela"].forEach((k) => form.elements[k].addEventListener("change", () => clear(k)));
  ["nome", "whatsapp", "cidade"].forEach((k) => form.elements[k].addEventListener("input", () => clear(k)));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let firstBad = null;
    Object.entries(checks).forEach(([k, fn]) => {
      const ok = fn(val(k));
      box(k).classList.toggle("is-invalid", !ok);
      if (!ok && !firstBad) firstBad = k === "tipo" ? $('input[name="tipo"]') : form.elements[k];
    });
    if (firstBad) {
      firstBad.focus({ preventScroll: true });
      (firstBad.closest(".q, .field") || firstBad).scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const lead = {
      tipo: val("tipo"),
      credito: val("credito"),
      parcela: val("parcela"),
      nome: val("nome").trim(),
      whatsapp: val("whatsapp"),
      cidade: val("cidade").trim(),
      origem: "simulador-2",
      pagina: location.href,
      data: new Date().toISOString(),
    };

    const msg = [
      `Olá, equipe Lutz Capital! Sou ${lead.nome}, de ${lead.cidade}.`,
      "Fiz a simulação no site:",
      `• Objetivo: ${lead.tipo}`,
      `• Crédito: ${lead.credito}`,
      `• Parcela que cabe no mês: ${lead.parcela}`,
      `• WhatsApp: ${lead.whatsapp}`,
    ].join("\n");
    const waUrl = `https://api.whatsapp.com/send/?phone=${WHATSAPP}&text=${encodeURIComponent(msg)}`;

    // Integrações
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "lead_simulador", variante: "simulador-2", tipo: lead.tipo, credito: lead.credito, parcela: lead.parcela });
    if (typeof window.fbq === "function") window.fbq("track", "Lead", { content_category: lead.tipo });
    if (LEAD_WEBHOOK) {
      try {
        fetch(LEAD_WEBHOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead), keepalive: true });
      } catch (_) { /* não bloqueia o usuário */ }
    }

    // Tela final
    $("[data-first-name]").textContent = lead.nome.split(" ")[0];
    const rows = [["Objetivo", lead.tipo], ["Crédito", lead.credito], ["Parcela", lead.parcela], ["Cidade", lead.cidade]];
    const summary = $("[data-summary]");
    summary.textContent = "";
    rows.forEach(([k, v]) => {
      const d = document.createElement("div");
      const s = document.createElement("small");
      const b = document.createElement("strong");
      s.textContent = k; b.textContent = v;
      d.append(s, b); summary.append(d);
    });
    $("[data-wa]").href = waUrl;
    $("[data-form-body]").hidden = true;
    $("[data-done]").hidden = false;
    if (window.innerWidth < 980) form.scrollIntoView({ behavior: "smooth", block: "start" });
    window.open(waUrl, "_blank", "noopener");
  });
})();
