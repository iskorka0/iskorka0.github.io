/* ============================================================
   KIRA // СИГНАЛ — интерактив, глитч-движок, навигация
   ============================================================ */
(() => {
  "use strict";

  const DOWNLOAD_URL = "https://kira.vibecoder.help";
  const GLYPHS = "KIRA01#%/?*+=<>░▒▓█╳∆ИКРА";
  const PROJECTS = [
    {
      id: "01",
      name: "KIRA // CORE",
      about: "нету",
      size: "18.4 МБ",
      os: "Windows 10 / 11",
      image: "assets/proj-null-540.png",
      tag: "BUILD // CORE",
      version: "0.4.2",
      format: ".exe / portable",
      status: "СТАБИЛЬНЫЙ",
      desc: "нету",
      notes: ["Без установки — распаковал и запустил", "Горячие клавиши и свой конфиг", "Работает полностью офлайн"]
    },
    {
      id: "02",
      name: "SIGNAL DECAY",
      about: "нету",
      size: "42.7 МБ",
      os: "Windows / Linux",
      image: "assets/proj-signal-540.png",
      tag: "BUILD // SIGNAL",
      version: "1.1.0",
      format: ".exe / AppImage",
      status: "В РАЗРАБОТКЕ",
      desc: "нету",
      notes: ["Живой предпросмотр 24/60 fps", "Экспорт в GIF, PNG-секвенции и WAV", "Пресеты и случайный генератор"]
    },
    {
      id: "03",
      name: "NULL ARCHIVE",
      about: "нету",
      size: "9.2 МБ",
      os: "Windows 10 / 11",
      image: "assets/proj-archive-540.png",
      tag: "BUILD // ARCHIVE",
      version: "0.9.6",
      format: ".exe / portable",
      status: "СТАБИЛЬНЫЙ",
      desc: "нету",
      notes: ["Локальное шифрование, без синхронизации", "Теги, быстрый поиск и версии", "Тёмный интерфейс без отвлечений"]
    },
    {
      id: "04",
      name: "VIBE TERMINAL",
      about: "нету",
      size: "6.8 МБ",
      os: "Linux / macOS",
      image: "assets/proj-null-540.png",
      tag: "BUILD // TTY",
      version: "0.3.1",
      format: ".deb / .dmg",
      status: "БЕТА",
      desc: "нету",
      notes: ["Минимальное потребление памяти", "Макросы и профили под задачи", "Открытый формат тем"]
    }
  ];

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const rnd = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randChar = () => rnd(GLYPHS.split(""));

  /* ── boot ───────────────────────────────────────────────── */
  const boot = $("#boot");
  const bootFill = $("#boot-fill");
  const bootPct = $("#boot-pct");
  const bootLog = $("#boot-log");
  const bootHex = $("#boot-hex");
  const bootLines = ["ИНИЦИАЛИЗАЦИЯ СИГНАЛА...", "ЗАГРУЗКА ПОМЕХ...", "ПРОВЕРКА КАНАЛА KIRA...", "ГОТОВО / ВХОД"];
  let p = 0;
  const bootTimer = setInterval(() => {
    p = Math.min(100, p + Math.floor(8 + Math.random() * 18));
    bootFill.style.width = p + "%";
    bootPct.textContent = String(p).padStart(2, "0") + "%";
    bootLog.textContent = bootLines[Math.min(3, Math.floor(p / 26))];
    bootHex.textContent = "▓▒░ " + Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, "0")
    ).join(" ") + " ░▒▓";
    if (p >= 100) {
      clearInterval(bootTimer);
      setTimeout(() => boot.classList.add("done"), 180);
    }
  }, 95);

  /* ── clock + hex stream ─────────────────────────────────── */
  const clock = $("#clock");
  const hexstream = $("#hexstream");
  function tickClock() {
    const d = new Date();
    clock.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()]
      .map(n => String(n).padStart(2, "0")).join(":");
    hexstream.textContent = "0x" + Math.floor(Math.random() * 0xffffff).toString(16).toUpperCase().padStart(6, "0");
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ── scramble engine ────────────────────────────────────── */
  const scramblers = $$("[data-scramble]").map(el => ({ el, text: el.dataset.scramble }));
  const letters = $$(".gletter").map(el => ({ el, text: el.dataset.scramble }));
  let burst = 0;

  function scrambleOnce(target, intensity = 0.6) {
    const src = target.text;
    let out = "";
    for (let i = 0; i < src.length; i++) {
      out += (src[i] !== " " && Math.random() < intensity) ? randChar() : src[i];
    }
    target.el.textContent = out;
    return src;
  }
  function restore(target, text) {
    target.el.textContent = text;
  }
  const visible = t => !!t.el.closest(".page.active, .topbar");

  setInterval(() => {
    const pool = scramblers.filter(visible);
    if (!pool.length) return;
    burst++;
    const t = rnd(pool);
    const src = scrambleOnce(t, 0.45 + Math.random() * 0.45);
    setTimeout(() => restore(t, src), 90 + Math.random() * 110);
    if (burst % 4 === 0) {
      const l = rnd(letters);
      const ls = scrambleOnce(l, 1);
      setTimeout(() => restore(l, ls), 110);
    }
  }, 1400);

  /* hover scramble for tags & letters */
  scramblers.forEach(t => {
    let iv = 0;
    t.el.addEventListener("mouseenter", () => {
      clearInterval(iv);
      let step = 0;
      iv = setInterval(() => {
        scrambleOnce(t, 0.75);
        if (++step >= 5) { clearInterval(iv); iv = 0; restore(t, t.text); }
      }, 65);
    });
    t.el.addEventListener("mouseleave", () => { clearInterval(iv); iv = 0; restore(t, t.text); });
  });

  /* ── ticker with live random characters ─────────────────── */
  const track = $("#ticker-track");
  const tickerChars = [];
  const unit = "  KIRA // НЕ ШАБЛОН  ░▒▓  0x9F  ╳  ПОМЕХИ  ▓▒░  СИГНАЛ АКТИВЕН  ";
  for (let k = 0; k < 2; k++) {
    for (const ch of unit) {
      const s = document.createElement("span");
      s.textContent = ch;
      track.appendChild(s);
      tickerChars.push(s);
    }
  }
  setInterval(() => {
    if (!$("#page-home").classList.contains("active")) return;
    for (let i = 0; i < 2; i++) {
      const s = rnd(tickerChars);
      if (s.textContent.trim()) s.textContent = randChar();
    }
  }, 700);

  /* ── фон: рисуется один раз (живая помеха — композитный .tear) ── */
  const canvas = $("#noise");
  const ctx = canvas.getContext("2d", { alpha: false });
  let cw, ch;
  function resizeCanvas() {
    cw = canvas.width = Math.max(120, Math.ceil(innerWidth / 3));
    ch = canvas.height = Math.max(120, Math.ceil(innerHeight / 3));
    ctx.fillStyle = "#0b0b0d";
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = "rgba(239,236,228,0.055)";
    for (let x = 0; x < cw; x += 14) ctx.fillRect(x, 0, 1, ch);
    for (let y = 0; y < ch; y += 14) ctx.fillRect(0, y, cw, 1);
    for (let i = 0; i < Math.floor(cw * ch / 140); i++) {
      ctx.fillStyle = Math.random() < 0.5 ? "rgba(239,236,228,0.12)" : "rgba(239,236,228,0.045)";
      ctx.fillRect(Math.floor(Math.random() * cw), Math.floor(Math.random() * ch), 1, 1);
    }
    const y = Math.floor(Math.random() * ch);
    ctx.fillStyle = "rgba(225,37,27,0.26)";
    ctx.fillRect(0, y, cw, 1);
  }
  resizeCanvas();
  let resizeRaf = 0;
  addEventListener("resize", () => {
    if (!resizeRaf) resizeRaf = requestAnimationFrame(() => { resizeRaf = 0; resizeCanvas(); });
  });

  /* ── курсор: translate3d + rAF только при движении ──────── */
  const cursor = $("#cursor");
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, rafCursor = 0;
  function applyCursor() {
    cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`;
  }
  applyCursor();
  function follow() {
    cx += (mx - cx) * 0.28;
    cy += (my - cy) * 0.28;
    applyCursor();
    if (Math.abs(mx - cx) > 0.3 || Math.abs(my - cy) > 0.3) {
      rafCursor = requestAnimationFrame(follow);
    } else {
      rafCursor = 0;
    }
  }
  addEventListener("pointermove", e => {
    mx = e.clientX; my = e.clientY;
    cursor.classList.toggle("hot", !!e.target.closest("button,a,.proj-row,.gletter"));
    if (!rafCursor) rafCursor = requestAnimationFrame(follow);
  }, { passive: true });

  /* ── навигация: перелистывание + док ────────────────────── */
  const pages = $$(".page");
  const dockBtns = $$(".dock-btn");
  const dockPill = $("#dock-pill");
  const turnEdge = $("#turn-edge");
  const order = ["home", "about", "contact", "projects"];
  let current = "home";
  let flipTimer = 0;

  function movePill(btn) {
    const d = $("#dock").getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    dockPill.style.width = b.width + "px";
    dockPill.style.transform = `translateX(${b.left - d.left - 9}px)`;
  }

  function clearFlip() {
    clearTimeout(flipTimer);
    pages.forEach(pg => {
      pg.classList.remove("flip-out", "flip-in");
      pg.style.zIndex = "";
      if (pg.dataset.page !== current) pg.classList.remove("active");
    });
    stage.classList.remove("flipping");
    turnEdge.classList.remove("on");
  }

  function showPage(name, animate = true) {
    if (!order.includes(name) || name === current) return;
    const btn = dockBtns.find(b => b.dataset.go === name);
    if (!btn) return;

    const prev = current;
    const back = order.indexOf(name) < order.indexOf(prev);
    clearFlip();
    document.body.classList.toggle("dir-prev", back);
    document.body.classList.toggle("dir-next", !back);

    const out = pages.find(pg => pg.dataset.page === prev);
    const inn = pages.find(pg => pg.dataset.page === name);
    current = name;
    dockBtns.forEach(b => b.classList.toggle("active", b === btn));
    movePill(btn);
    if (location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
    inn.scrollTop = 0;

    if (animate && out && inn) {
      stage.classList.add("flipping");
      inn.classList.add("active");
      out.classList.add("active");
      inn.style.zIndex = "2";
      out.style.zIndex = "3";
      void out.offsetWidth;
      out.classList.add("flip-out");
      inn.classList.add("flip-in");
      turnEdge.classList.add("on");
      flipTimer = setTimeout(clearFlip, 500);
    } else {
      pages.forEach(pg => pg.classList.toggle("active", pg === inn));
    }
  }

  $$("[data-go]").forEach(el => el.addEventListener("click", () => showPage(el.dataset.go)));
  addEventListener("hashchange", () => showPage(location.hash.slice(1) || "home", false));
  addEventListener("resize", () => movePill(dockBtns.find(b => b.classList.contains("active"))));

  /* ── projects table + red frosted modal ─────────────────── */
  const table = $("#proj-table");
  const overlay = $("#overlay");
  const mwTitle = $("#mw-title");
  const mwDesc = $("#mw-desc");
  const mwImg = $("#mw-img");
  const mwSpecs = $("#mw-specs");
  const mwNotes = $("#mw-notes");
  const mwKicker = $("#mw-kicker");
  const mwTag = $("#mw-tag");
  const mwDownload = $("#mw-download");

  PROJECTS.forEach(p => {
    const row = document.createElement("button");
    row.className = "proj-row";
    row.type = "button";
    row.setAttribute("role", "listitem");
    row.innerHTML = `
      <div class="row-name"><span class="row-idx">/ ${p.id}</span>${p.name}</div>
      <div class="row-about">${p.about}</div>
      <div class="row-size"><b>${p.size}</b></div>
      <div class="row-os">${p.os}</div>
      <div class="row-arrow">↗</div>`;
    row.addEventListener("click", () => openProject(p));
    table.appendChild(row);
  });

  function openProject(p) {
    mwKicker.textContent = `ПРОЕКТ / ${p.id} // ${p.status}`;
    mwTitle.textContent = p.name;
    mwDesc.textContent = p.desc;
    mwImg.src = p.image;
    mwImg.alt = p.name;
    mwTag.textContent = p.tag;
    mwSpecs.innerHTML = `
      <div><small>ВЕРСИЯ</small><b>${p.version}</b></div>
      <div><small>РАЗМЕР</small><b>${p.size}</b></div>
      <div><small>ОПЕРАЦИОННАЯ СИСТЕМА</small><b>${p.os}</b></div>
      <div><small>ФОРМАТ</small><b>${p.format}</b></div>`;
    mwNotes.innerHTML = p.notes.map(n => `<div>${n}</div>`).join("");
    mwDownload.href = DOWNLOAD_URL;
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    $("#mw-close").focus();
  }
  function closeModal() {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
  }
  $("#mw-close").addEventListener("click", closeModal);
  overlay.addEventListener("click", e => { if (e.target === overlay) closeModal(); });
  addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

  /* ── contact terminal + copy ────────────────────────────── */
  const termLog = $("#term-log");
  const termForm = $("#term-form");
  const termInput = $("#term-input");
  const termStatus = $("#term-status");
  function logLine(html) {
    const div = document.createElement("div");
    div.innerHTML = html;
    termLog.appendChild(div);
    termLog.scrollTop = termLog.scrollHeight;
  }
  termForm.addEventListener("submit", e => {
    e.preventDefault();
    const msg = termInput.value.trim();
    if (!msg) return;
    const code = Array.from({ length: 8 }, () =>
      Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, "0")).join(":");
    logLine(`<span class="t-prompt">&gt;</span> ${msg.replace(/[<>&]/g, "")}`);
    logLine(`<span class="sys">ПАКЕТ СФОРМИРОВАН [${code}]</span>`);
    logLine(`<span class="sys">КАНАЛ: STEAM / MrSaharok — открой профиль и напиши напрямую ↗</span>`);
    termStatus.textContent = "ПЕРЕДАЧА ПОДГОТОВЛЕНА";
    termInput.value = "";
  });

  const copyBtn = $("#copy-site");
  copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(DOWNLOAD_URL); }
    catch (_) {
      const ta = document.createElement("textarea");
      ta.value = DOWNLOAD_URL; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove();
    }
    $("#copy-mark").textContent = "✓";
    copyBtn.querySelector("b").textContent = "ССЫЛКА СКОПИРОВАНА";
    termStatus.textContent = "БУФЕР ОБНОВЛЁН";
    setTimeout(() => {
      $("#copy-mark").textContent = "⧉";
      copyBtn.querySelector("b").textContent = "СКОПИРОВАТЬ ССЫЛКУ";
    }, 1800);
  });

  /* ── init from hash ─────────────────────────────────────── */
  const initial = location.hash.slice(1) || "home";
  showPage(order.includes(initial) ? initial : "home", false);
  setTimeout(() => movePill(dockBtns.find(b => b.classList.contains("active"))), 60);
})();
