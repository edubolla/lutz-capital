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

  // CTAs das seções: rolam até o formulário do topo e destacam o cartão
  const goToForm = (e) => {
    e.preventDefault();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    form.classList.remove("is-pulse");
    void form.offsetWidth;
    form.classList.add("is-pulse");
    const first = $('input[name="tipo"]:checked') ? form.elements.credito : $('input[name="tipo"]');
    if (first && !$("[data-form-body]").hidden) setTimeout(() => first.focus({ preventScroll: true }), 700);
  };
  $$("[data-to-form]").forEach((a) => a.addEventListener("click", goToForm));

  // Botão fixo no celular: aparece quando o formulário sai da tela
  const dock = $("[data-dock]");
  if (dock && "IntersectionObserver" in window) {
    let pastForm = false, nearFinal = false;
    const update = () => dock.classList.toggle("is-on", pastForm && !nearFinal);
    new IntersectionObserver(([en]) => { pastForm = !en.isIntersecting && en.boundingClientRect.top < 0; update(); }).observe(form);
    // esconde perto do CTA final para não cobrir o botão dele
    new IntersectionObserver(([en]) => { nearFinal = en.isIntersecting; update(); }).observe($(".last"));
  }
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
  const mask = (tel) => tel.addEventListener("input", () => {
    const d = tel.value.replace(/\D/g, "").slice(0, 11);
    let out = d;
    if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 6) out = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    tel.value = out;
  });

  const contactChecks = {
    nome: (v) => v.trim().length >= 2,
    whatsapp: (v) => v.replace(/\D/g, "").length >= 10,
    cidade: (v) => v.trim().length >= 2,
  };

  // Envia o lead: mensagem no WhatsApp + dataLayer + Meta Pixel + webhook opcional
  const sendLead = (lead) => {
    const lines = [
      `Olá, equipe Lutz Capital! Sou ${lead.nome}, de ${lead.cidade}.`,
      lead.tipo ? "Fiz a simulação no site:" : "Quero uma simulação gratuita.",
    ];
    if (lead.tipo) lines.push(`• Objetivo: ${lead.tipo}`);
    if (lead.credito) lines.push(`• Crédito: ${lead.credito}`);
    if (lead.parcela) lines.push(`• Parcela que cabe no mês: ${lead.parcela}`);
    lines.push(`• WhatsApp: ${lead.whatsapp}`);
    const waUrl = `https://api.whatsapp.com/send/?phone=${WHATSAPP}&text=${encodeURIComponent(lines.join("\n"))}`;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "lead_simulador", variante: lead.origem, tipo: lead.tipo, credito: lead.credito, parcela: lead.parcela });
    if (typeof window.fbq === "function") window.fbq("track", "Lead", { content_category: lead.tipo || "Não informado" });
    if (LEAD_WEBHOOK) {
      try {
        fetch(LEAD_WEBHOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead), keepalive: true });
      } catch (_) { /* não bloqueia o usuário */ }
    }
    return waUrl;
  };

  const baseLead = (f, origem) => ({
    tipo: val("tipo"),
    credito: val("credito"),
    parcela: val("parcela"),
    nome: f.elements.nome.value.trim(),
    whatsapp: f.elements.whatsapp.value,
    cidade: f.elements.cidade.value.trim(),
    origem,
    pagina: location.href,
    data: new Date().toISOString(),
  });

  // ---- Formulário do topo ----
  mask(form.elements.whatsapp);
  const checks = { tipo: (v) => !!v, credito: (v) => !!v, parcela: (v) => !!v, ...contactChecks };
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

    const lead = baseLead(form, "simulador-2");
    const waUrl = sendLead(lead);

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

  // ---- Formulário reduzido (última chamada) ----
  const mini = $("#sim3");
  if (mini) {
    mask(mini.elements.whatsapp);
    const field = (k) => mini.elements[k].closest(".field");
    Object.keys(contactChecks).forEach((k) => mini.elements[k].addEventListener("input", () => field(k).classList.remove("is-invalid")));
    mini.addEventListener("submit", (e) => {
      e.preventDefault();
      let firstBad = null;
      Object.entries(contactChecks).forEach(([k, fn]) => {
        const ok = fn(mini.elements[k].value);
        field(k).classList.toggle("is-invalid", !ok);
        if (!ok && !firstBad) firstBad = mini.elements[k];
      });
      if (firstBad) { firstBad.focus(); return; }

      // Se a pessoa já escolheu algo no formulário do topo, aproveita na mensagem
      const lead = baseLead(mini, "simulador-2-rodape");
      const waUrl = sendLead(lead);
      $("[data-mini-name]").textContent = lead.nome.split(" ")[0];
      $("[data-mini-wa]").href = waUrl;
      mini.style.minHeight = `${mini.offsetHeight}px`;
      $("[data-mini-body]").hidden = true;
      $("[data-mini-done]").hidden = false;
      window.open(waUrl, "_blank", "noopener");
    });
  }

  const year = $("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
