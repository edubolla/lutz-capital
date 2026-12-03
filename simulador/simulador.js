/* Lutz Capital — Simulador (3 passos) */
(() => {
  "use strict";

  // ---- Configuração ----
  const WHATSAPP = "5551989270882";
  // Opcional: URL de um webhook (CRM, RD Station, Make/Zapier, planilha) que recebe o lead em JSON.
  const LEAD_WEBHOOK = "";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const form = $("#sim");
  const steps = { 1: $('[data-step="1"]'), 2: $('[data-step="2"]'), 3: $('[data-step="3"]'), done: $('[data-step="done"]') };
  const segs = $$(".progress__seg");
  const backBtn = $("[data-back]");
  const stepN = $("[data-step-n]");
  const picked = $("[data-picked]");
  let current = 1;

  const show = (n, dir = 1) => {
    Object.values(steps).forEach((s) => s.classList.remove("is-active", "is-back"));
    const el = steps[n];
    el.classList.add("is-active");
    if (dir < 0) el.classList.add("is-back");
    current = n;
    const idx = n === "done" ? 3 : n;
    segs.forEach((s, i) => s.classList.toggle("is-on", i < idx));
    $(".progress").setAttribute("aria-valuenow", String(idx));
    stepN.textContent = idx;
    backBtn.hidden = n === 1 || n === "done";
    $(".sim__count").hidden = n === "done";
    renderPicked();
    if (n === 3) setTimeout(() => $('input[name="nome"]').focus({ preventScroll: true }), 350);
    if (window.innerWidth < 760) form.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const val = (name) => (form.elements[name] && form.elements[name].value) || "";

  const renderPicked = () => {
    const items = [val("tipo"), current !== 2 ? val("credito") : ""].filter(Boolean);
    picked.hidden = current === 1 || current === "done" || !items.length;
    picked.innerHTML = items.map((t) => `<span class="chip">${t}</span>`).join("");
  };

  // Escolhas avançam sozinhas
  $$('input[name="tipo"]').forEach((r) => r.addEventListener("change", () => setTimeout(() => show(2), 280)));
  $$('input[name="credito"]').forEach((r) => r.addEventListener("change", () => setTimeout(() => show(3), 280)));
  backBtn.addEventListener("click", () => show(current - 1, -1));

  // Pré-seleção por URL: /simulador?tipo=imovel (útil em anúncios)
  const map = { carro: "Carro", moto: "Moto", imovel: "Imóvel", patrimonio: "Patrimônio" };
  const pre = new URLSearchParams(location.search).get("tipo");
  if (pre && map[pre.toLowerCase()]) {
    const r = $(`input[name="tipo"][value="${map[pre.toLowerCase()]}"]`);
    if (r) { r.checked = true; show(2); }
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
    nome: (v) => v.trim().length >= 2,
    whatsapp: (v) => v.replace(/\D/g, "").length >= 10,
    cidade: (v) => v.trim().length >= 2,
  };
  Object.keys(checks).forEach((k) => {
    form.elements[k].addEventListener("input", () => form.elements[k].closest(".field").classList.remove("is-invalid"));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let firstBad = null;
    Object.entries(checks).forEach(([k, fn]) => {
      const ok = fn(val(k));
      form.elements[k].closest(".field").classList.toggle("is-invalid", !ok);
      if (!ok && !firstBad) firstBad = form.elements[k];
    });
    if (firstBad) { firstBad.focus(); return; }

    const lead = {
      tipo: val("tipo"),
      credito: val("credito"),
      nome: val("nome").trim(),
      whatsapp: val("whatsapp"),
      cidade: val("cidade").trim(),
      origem: "simulador",
      pagina: location.href,
      data: new Date().toISOString(),
    };

    const msg = [
      `Olá, equipe Lutz Capital! Sou ${lead.nome}, de ${lead.cidade}.`,
      "Fiz a simulação no site:",
      `• Objetivo: ${lead.tipo}`,
      `• Crédito: ${lead.credito}`,
      `• WhatsApp: ${lead.whatsapp}`,
    ].join("\n");
    const waUrl = `https://api.whatsapp.com/send/?phone=${WHATSAPP}&text=${encodeURIComponent(msg)}`;

    // Integrações
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "lead_simulador", tipo: lead.tipo, credito: lead.credito });
    if (typeof window.fbq === "function") window.fbq("track", "Lead", { content_category: lead.tipo });
    if (LEAD_WEBHOOK) {
      try {
        fetch(LEAD_WEBHOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead), keepalive: true });
      } catch (_) { /* não bloqueia o usuário */ }
    }

    // Tela final
    $("[data-first-name]").textContent = lead.nome.split(" ")[0];
    $("[data-summary]").innerHTML = [["Objetivo", lead.tipo], ["Crédito", lead.credito], ["WhatsApp", lead.whatsapp], ["Cidade", lead.cidade]]
      .map(([k, v]) => `<div><small>${k}</small><strong></strong></div>`).join("");
    $$("[data-summary] strong").forEach((el, i) => { el.textContent = [lead.tipo, lead.credito, lead.whatsapp, lead.cidade][i]; });
    $("[data-wa]").href = waUrl;
    show("done");
    window.open(waUrl, "_blank", "noopener");
  });
})();
