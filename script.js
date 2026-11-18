/* Lutz Capital — interactions */
(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const WHATSAPP = "5551989270882";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header ---------- */
  const header = $(".header");
  const mobileCta = $(".mobile-cta");
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 20);
    if (mobileCta) {
      const diag = $("#diagnostico").getBoundingClientRect();
      const nearForm = diag.top < window.innerHeight && diag.bottom > 0;
      mobileCta.classList.toggle("is-visible", y > window.innerHeight * 0.8 && !nearForm);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const burger = $(".header__burger");
  const menu = $(".mobile-menu");
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-expanded", String(!open));
    menu.hidden = open;
    header.classList.toggle("is-scrolled", !open || window.scrollY > 20);
  });
  $$("a", menu).forEach((a) => a.addEventListener("click", () => { burger.setAttribute("aria-expanded", "false"); menu.hidden = true; }));

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el, i) => {
    // light stagger for siblings
    const sibs = el.parentElement ? $$(":scope > .reveal", el.parentElement) : [];
    const idx = sibs.indexOf(el);
    if (idx > 0) el.style.transitionDelay = `${Math.min(idx * 70, 420)}ms`;
    io.observe(el);
  });
  const steps = $("[data-steps]");
  if (steps) new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { steps.classList.add("is-in"); o.disconnect(); } }, { threshold: 0.3 }).observe(steps);

  /* ---------- Rotating word ---------- */
  const words = $$(".rotator__word");
  if (words.length > 1 && !reduceMotion) {
    let i = 0;
    setInterval(() => {
      const cur = words[i];
      cur.classList.remove("is-active");
      cur.classList.add("is-leaving");
      setTimeout(() => cur.classList.remove("is-leaving"), 600);
      i = (i + 1) % words.length;
      words[i].classList.add("is-active");
    }, 2400);
  }

  /* ---------- Video ---------- */
  $$("[data-video]").forEach((card) => {
    const video = $("video", card);
    const play = () => {
      video.controls = true;
      video.play();
      card.classList.add("is-playing");
    };
    $(".video-card__play", card).addEventListener("click", play);
    video.addEventListener("ended", () => { card.classList.remove("is-playing"); video.controls = false; video.load(); });
  });

  /* ---------- Counters ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      countIO.unobserve(el);
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || "0", 10);
      const fmt = (v) => v.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "sep" in el.dataset });
      if (reduceMotion) { el.textContent = fmt(target); return; }
      const t0 = performance.now();
      const dur = 1600;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- Pains checklist ---------- */
  const pains = $$(".pain");
  const result = $("[data-pains-result]");
  const painMsgs = [
    "Marque as situações acima para ver como o consórcio planejado pode ajudar.",
    "<strong>1 situação.</strong> Já é motivo para conversar: um plano sem juros pode mudar essa conta.",
    "<strong>2 situações.</strong> O consórcio com estratégia resolve exatamente esse tipo de cenário.",
    "<strong>3 situações.</strong> Você é o perfil de quem mais ganha com planejamento. Vamos montar o seu?",
    "<strong>4 ou mais.</strong> Hora de parar de adiar. Um diagnóstico gratuito mostra o caminho em minutos.",
  ];
  pains.forEach((p) => p.addEventListener("click", () => {
    p.setAttribute("aria-pressed", p.getAttribute("aria-pressed") === "true" ? "false" : "true");
    const n = pains.filter((x) => x.getAttribute("aria-pressed") === "true").length;
    $(".pains__meter span", result).style.width = `${(n / pains.length) * 100}%`;
    $(".pains__msg", result).innerHTML = painMsgs[Math.min(n, 4)];
  }));

  /* ---------- Simulator ----------
     Premissas ilustrativas: ajuste aqui com as condições reais da HS. */
  const SIM = {
    imovel: {
      valor: { min: 100000, max: 1500000, step: 10000, def: 400000 },
      prazo: { min: 120, max: 220, step: 10, def: 180 },
      bankRateYear: 0.12,      // juros a.a. financiamento imobiliário (sistema SAC)
      bankEntry: 0.2,          // entrada exigida pelo banco
      system: "sac",
      admFee: 0.22,            // taxa de administração total no prazo
      reserve: 0.02,           // fundo de reserva
      labels: ["Financiamento: juros de 12% a.a., sistema SAC, entrada de 20%.", "Consórcio: taxa de administração de 22% + fundo de reserva de 2% sobre o crédito, diluídos no prazo.", "Mesmo prazo para os dois caminhos. Sem correção monetária, seguros ou tarifas."],
    },
    veiculo: {
      valor: { min: 30000, max: 400000, step: 5000, def: 120000 },
      prazo: { min: 36, max: 100, step: 4, def: 72 },
      bankRateYear: 0.24,      // CDC veículos (~1,8% a.m.)
      bankEntry: 0.2,
      system: "price",
      admFee: 0.16,
      reserve: 0.02,
      labels: ["Financiamento: juros de 24% a.a. (CDC), tabela Price, entrada de 20%.", "Consórcio: taxa de administração de 16% + fundo de reserva de 2% sobre o crédito, diluídos no prazo.", "Mesmo prazo para os dois caminhos. Sem correção monetária, seguros, IOF ou tarifas."],
    },
  };
  let simType = "imovel";
  const inValor = $('[data-in="valor"]');
  const inPrazo = $('[data-in="prazo"]');
  const outValor = $('[data-out="valor"]');
  const outPrazo = $('[data-out="prazo"]');
  const r = (k) => $(`[data-r="${k}"]`);

  const fill = (input) => {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--p", `${p}%`);
  };

  const animateText = (el, to) => {
    const from = parseFloat(el.dataset.v || "0");
    el.dataset.v = to;
    if (reduceMotion) { el.textContent = brl(to); return; }
    const t0 = performance.now();
    const dur = 500;
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = brl(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const calc = () => {
    const cfg = SIM[simType];
    const valor = +inValor.value;
    const n = +inPrazo.value;
    outValor.textContent = brl(valor);
    outPrazo.textContent = `${n} meses`;
    fill(inValor); fill(inPrazo);

    // Banco
    const entrada = valor * cfg.bankEntry;
    const P = valor - entrada;
    const i = Math.pow(1 + cfg.bankRateYear, 1 / 12) - 1;
    let first, totalFin;
    if (cfg.system === "sac") {
      const amort = P / n;
      first = amort + P * i;
      totalFin = P + (P * i * (n + 1)) / 2;
    } else {
      first = (P * i) / (1 - Math.pow(1 + i, -n));
      totalFin = first * n;
    }
    const bankTotal = entrada + totalFin;

    // Consórcio
    const consTotal = valor * (1 + cfg.admFee + cfg.reserve);
    const consParcela = consTotal / n;
    const saving = bankTotal - consTotal;

    animateText(r("bank-entrada"), entrada);
    animateText(r("bank-parcela"), first);
    animateText(r("bank-total"), bankTotal);
    r("cons-entrada").textContent = "R$ 0";
    animateText(r("cons-parcela"), consParcela);
    animateText(r("cons-total"), consTotal);
    animateText(r("saving"), Math.max(saving, 0));
    const pct = Math.round((saving / bankTotal) * 100);
    r("saving-note").textContent = saving > 0
      ? `Cerca de ${pct}% a menos no custo total, e sem precisar de ${brl(entrada)} de entrada.`
      : "Neste cenário a diferença é pequena. O diagnóstico mostra a melhor alternativa.";

    const max = Math.max(bankTotal, consTotal);
    $('[data-bar="bank"]').style.width = `${(bankTotal / max) * 100}%`;
    $('[data-bar="cons"]').style.width = `${(consTotal / max) * 100}%`;

    $("[data-assumptions]").innerHTML = cfg.labels.map((l) => `<li>${l}</li>`).join("");
  };

  const setType = (type) => {
    simType = type;
    const cfg = SIM[type];
    $$("[data-sim-type]").forEach((b, idx) => {
      const on = b.dataset.simType === type;
      b.setAttribute("aria-selected", String(on));
      if (on) b.parentElement.dataset.active = String(idx);
    });
    Object.assign(inValor, { min: cfg.valor.min, max: cfg.valor.max, step: cfg.valor.step });
    inValor.value = cfg.valor.def;
    Object.assign(inPrazo, { min: cfg.prazo.min, max: cfg.prazo.max, step: cfg.prazo.step });
    inPrazo.value = cfg.prazo.def;
    calc();
  };
  $$("[data-sim-type]").forEach((b) => b.addEventListener("click", () => setType(b.dataset.simType)));
  inValor.addEventListener("input", calc);
  inPrazo.addEventListener("input", calc);
  setType("imovel");

  // Carry simulator choice into the form
  $("[data-sim-cta]").addEventListener("click", () => {
    const val = simType === "imovel" ? "Comprar um imóvel" : "Comprar ou trocar de veículo";
    const radio = $(`input[name="objetivo"][value="${val}"]`);
    if (radio) radio.checked = true;
  });

  /* ---------- Method tabs (autoplay) ---------- */
  const method = $(".method");
  const mTabs = $$("[data-method]");
  const mPanels = $$(".method__panel");
  let mIdx = 0;
  let mTimer;
  const showMethod = (i) => {
    mIdx = i;
    mTabs.forEach((t, k) => t.setAttribute("aria-selected", String(k === i)));
    mPanels.forEach((p, k) => p.classList.toggle("is-active", k === i));
  };
  const autoplay = () => {
    clearInterval(mTimer);
    if (reduceMotion) return;
    mTimer = setInterval(() => showMethod((mIdx + 1) % mTabs.length), 7000);
  };
  mTabs.forEach((t, k) => t.addEventListener("click", () => {
    showMethod(k);
    method.classList.add("is-paused");
    clearInterval(mTimer);
  }));
  new IntersectionObserver((en) => {
    if (en[0].isIntersecting && !method.classList.contains("is-paused")) autoplay();
    else clearInterval(mTimer);
  }, { threshold: 0.3 }).observe(method);

  /* ---------- Flip cards ---------- */
  $$(".flip").forEach((f) => f.addEventListener("click", () => {
    f.setAttribute("aria-pressed", f.getAttribute("aria-pressed") === "true" ? "false" : "true");
  }));

  /* ---------- Reviews marquee (duplicate for seamless loop) ---------- */
  const track = $(".reviews__track");
  if (track) track.innerHTML += track.innerHTML.replace(/<figure /g, '<figure aria-hidden="true" ');

  /* ---------- Wizard ---------- */
  const form = $("[data-wizard]");
  const stepsEls = $$(".wizard__step", form);
  const btnPrev = $("[data-prev]", form);
  const btnNext = $("[data-next]", form);
  const btnSubmit = $("[data-submit]", form);
  const err = $(".wizard__error", form);
  const bar = $(".wizard__progress span", form);
  const stepN = $("[data-step-n]", form);
  let cur = 0;

  const render = () => {
    stepsEls.forEach((s, i) => s.classList.toggle("is-active", i === cur));
    btnPrev.hidden = cur === 0;
    btnNext.hidden = cur === stepsEls.length - 1;
    btnSubmit.hidden = cur !== stepsEls.length - 1;
    bar.style.width = `${((cur + 1) / stepsEls.length) * 100}%`;
    stepN.textContent = cur + 1;
    err.hidden = true;
  };
  const valid = () => {
    const step = stepsEls[cur];
    const radios = $$('input[type="radio"]', step);
    if (radios.length) return radios.some((r) => r.checked);
    let ok = true;
    $$("input[required]", step).forEach((inp) => {
      const v = inp.value.trim();
      const bad = !v || (inp.type === "tel" && v.replace(/\D/g, "").length < 10);
      inp.classList.toggle("is-invalid", bad);
      if (bad) ok = false;
    });
    return ok;
  };
  const next = () => {
    if (!valid()) { err.textContent = "Escolha uma opção para continuar."; err.hidden = false; return; }
    if (cur < stepsEls.length - 1) { cur++; render(); }
  };
  btnNext.addEventListener("click", next);
  btnPrev.addEventListener("click", () => { if (cur > 0) { cur--; render(); } });
  // auto-advance on option pick
  $$('input[type="radio"]', form).forEach((r) => r.addEventListener("change", () => setTimeout(next, 260)));

  // phone mask
  const tel = $('input[name="whats"]', form);
  tel.addEventListener("input", () => {
    const d = tel.value.replace(/\D/g, "").slice(0, 11);
    let out = d;
    if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) out = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    tel.value = out;
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!valid()) { err.textContent = "Preencha nome e um WhatsApp válido."; err.hidden = false; return; }
    const d = Object.fromEntries(new FormData(form).entries());
    const msg = [
      `Olá, equipe Lutz Capital! Sou ${d.nome}${d.cidade ? `, de ${d.cidade}` : ""}.`,
      "Quero meu diagnóstico gratuito:",
      `• Objetivo: ${d.objetivo}`,
      `• Crédito: ${d.credito}`,
      `• Parcela que cabe: ${d.parcela}`,
      `• Prazo: ${d.prazo}`,
      `• Meu WhatsApp: ${d.whats}`,
    ].join("\n");
    const url = `https://api.whatsapp.com/send/?phone=${WHATSAPP}&text=${encodeURIComponent(msg)}`;

    // Hook para CRM / pixel: window.dataLayer
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "lead_diagnostico", objetivo: d.objetivo, credito: d.credito });

    stepsEls.forEach((s) => s.classList.remove("is-active"));
    $(".wizard__nav", form).hidden = true;
    $(".wizard__count", form).hidden = true;
    bar.style.width = "100%";
    const done = $(".wizard__done", form);
    done.hidden = false;
    $("[data-wa-fallback]", done).href = url;
    window.open(url, "_blank", "noopener");
  });
  render();

  /* ---------- Year ---------- */
  const y = $("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
