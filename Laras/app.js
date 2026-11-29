// Tahap 1 & 2+: Kerangka, tema, tab, ikon otomatis, jam kustom, drag bebas, edit jam, & efek mendarat

(function () {
  const root = document.documentElement;
  const ROW_HEIGHT = 48; // 1 jam = 1 baris = 48px
  const START_HOUR = 5;
  const END_HOUR = 23; // batas akhir papan (22.00 - 23.00)
  const STORAGE_ACTIVITIES = "laras_activities_v1";
  const STORAGE_BLOCKS = "laras_blocks_v1";

  // 1. Sinkronkan variasi & tema dari variabel di bagian atas styles.css
  const styles = getComputedStyle(root);
  const cssVersi = styles.getPropertyValue("--laras-versi").replace(/["']/g, "").trim().toUpperCase();
  if (cssVersi === "A" || cssVersi === "B" || cssVersi === "C") {
    root.dataset.versi = cssVersi;
  }
  const cssTema = styles.getPropertyValue("--laras-tema").replace(/["']/g, "").trim().toLowerCase();
  if (cssTema === "gelap" || cssTema === "terang") {
    root.dataset.tema = cssTema;
  }

  // Klik logo Laras untuk berpindah mode gelap/terang
  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    const syncThemeButton = () => {
      themeToggle.setAttribute("aria-pressed", root.dataset.tema === "terang" ? "true" : "false");
    };
    syncThemeButton();
    themeToggle.addEventListener("click", () => {
      root.dataset.tema = root.dataset.tema === "terang" ? "gelap" : "terang";
      syncThemeButton();
    });
  }

  // 2. Efek riak tombol (140-420ms)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-add, .dur-btn, .tab-btn, .day-chip-wrap, .block-delete-btn, .btn-scan-ulang, .btn-tiket-saksi");
    if (!btn) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const wave = document.createElement("span");
    wave.className = "ripple-wave";
    wave.style.width = `${size}px`;
    wave.style.height = `${size}px`;
    wave.style.left = `${e.clientX - rect.left - size / 2}px`;
    wave.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(wave);
    setTimeout(() => wave.remove(), 450);
  });

  // 3. Ikon otomatis berdasarkan deskripsi kegiatan
  const ICONS = {
    book: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
    checklist: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`,
    coffee: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>`,
    bed: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4v16"></path><path d="M2 8h18a2 2 0 0 1 2 2v10"></path><path d="M2 17h20"></path><path d="M6 8v9"></path></svg>`,
    gamepad: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="4"></rect><line x1="6" y1="12" x2="10" y2="12"></line><line x1="8" y1="10" x2="8" y2="14"></line><circle cx="15" cy="11" r="1"></circle><circle cx="17" cy="13" r="1"></circle></svg>`,
    dumbbell: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7v10"></path><path d="M18 7v10"></path><path d="M3 9v6"></path><path d="M21 9v6"></path><line x1="6" y1="12" x2="18" y2="12"></line></svg>`,
    users: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
    car: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14v-5l-2-5H7l-2 5v5z"></path><circle cx="7.5" cy="17.5" r="1.5"></circle><circle cx="16.5" cy="17.5" r="1.5"></circle></svg>`,
    sparkle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"></path></svg>`,
    clock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg>`,
  };

  const CATEGORY_LABELS = {
    belajar: "Belajar",
    tugas: "Tugas",
    istirahat: "Istirahat",
    organisasi: "Organisasi",
    lainnya: "Lainnya",
  };

  const ATURAN = window.LARAS_ATURAN || {
    KAPASITAS_KOIN: 10,
    PULIH_ISTIRAHAT_PER_JAM: 1,
    TARIF_BEBAN: { ringan: 0, sedang: 1, berat: 2 },
    ALASAN_DEFAULT: "Aktivitas harian ringan, jadi 0 koin/jam.",
    KATA_KUNCI: [],
  };

  function calcCoinValue(category, beban, durationMins) {
    const hours = durationMins / 60;
    if (category === "istirahat") {
      return Math.round(hours * ATURAN.PULIH_ISTIRAHAT_PER_JAM * 10) / 10;
    }
    const tarif = ATURAN.TARIF_BEBAN[beban] ?? 0;
    return -Math.round(hours * tarif * 10) / 10;
  }

  function formatCoinLabel(category, beban, durationMins) {
    const val = calcCoinValue(category, beban, durationMins);
    if (val > 0) return `+${val} koin`;
    return `${Math.abs(val)} koin`;
  }

  function detectActivityMeta(title, durationMins) {
    const t = title.toLowerCase();
    for (const rule of ATURAN.KATA_KUNCI) {
      if (rule.kata.some((k) => t.includes(k))) {
        return {
          iconKey: rule.ikon || "clock",
          category: rule.kategori,
          beban: rule.beban,
          alasan: rule.alasan,
          coinText: formatCoinLabel(rule.kategori, rule.beban, durationMins),
        };
      }
    }
    return {
      iconKey: "clock",
      category: "lainnya",
      beban: "ringan",
      alasan: ATURAN.ALASAN_DEFAULT,
      coinText: formatCoinLabel("lainnya", "ringan", durationMins),
    };
  }

  const DEFAULT_ACTIVITIES = [
    { id: "act-1", title: "Belajar materi minggu kemarin", duration: 120, category: "belajar", beban: "sedang", iconKey: "book", coinText: "2 koin" },
    { id: "act-2", title: "Ringkas catatan kuliah", duration: 60, category: "tugas", beban: "sedang", iconKey: "checklist", coinText: "1 koin" },
    { id: "act-3", title: "Makan & rebahan sebentar", duration: 30, category: "istirahat", beban: "ringan", iconKey: "coffee", coinText: "+0.5 koin" },
    { id: "act-4", title: "Rapat divisi UKM", duration: 60, category: "organisasi", beban: "sedang", iconKey: "users", coinText: "1 koin" },
    { id: "act-5", title: "Nganter orang tua kerja", duration: 30, category: "lainnya", beban: "ringan", iconKey: "car", coinText: "0 koin" },
  ];

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Abaikan jika penyimpanan penuh
    }
  }

  function formatDuration(mins) {
    if (mins < 60) return `${mins} mnt`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m === 0 ? `${h} jam` : `${h} jam ${m} mnt`;
  }

  function formatTime(totalMins, sep = ".") {
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return `${String(h).padStart(2, "0")}${sep}${String(m).padStart(2, "0")}`;
  }

  function parseTimeInput(val) {
    if (!val || !val.includes(":")) return null;
    const [hStr, mStr] = val.split(":");
    const h = Number(hStr);
    const m = Number(mStr);
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    return h * 60 + m;
  }

  let activities = loadJson(STORAGE_ACTIVITIES, DEFAULT_ACTIVITIES);
  let blocks = loadJson(STORAGE_BLOCKS, []);
  let selectedDuration = 60;
  let selectedDay = 6; // default Min 29 (hari ini)
  let tapSelectedActivityId = null;
  let dragPayload = null; // { kind: 'activity' | 'block', id }
  let lastLandedBlockId = null;
  let selectedBlockId = null;
  let toastTimer = null;

  const activityInput = document.getElementById("activityInput");
  const btnAddActivity = document.getElementById("btnAddActivity");
  const autoSuggestBox = document.getElementById("autoSuggestBox");
  const autoSuggestReason = document.getElementById("autoSuggestReason");
  const suggestCategory = document.getElementById("suggestCategory");
  const suggestLoad = document.getElementById("suggestLoad");
  const durationPicker = document.getElementById("durationPicker");
  const customDurationInput = document.getElementById("customDurationInput");
  const customTimeInput = document.getElementById("customTimeInput");
  const btnClearTime = document.getElementById("btnClearTime");
  const activityList = document.getElementById("activityList");
  const boardGrid = document.getElementById("boardGrid");
  const boardBlocksOverlay = document.getElementById("boardBlocksOverlay");
  const emptyBoardHint = document.getElementById("emptyBoardHint");
  const boardToast = document.getElementById("boardToast");
  const dayChipButtons = Array.from(document.querySelectorAll(".day-chip-wrap"));
  const coinRow = document.getElementById("coinRow");
  const coinCount = document.getElementById("coinCount");
  const coinDenseNote = document.getElementById("coinDenseNote");

  let lastRenderedCoins = null;
  let userOverrodeSuggest = false;

  // Pilih hari aktif di header chip
  dayChipButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      selectedDay = idx;
      dayChipButtons.forEach((b, i) => b.classList.toggle("is-today", i === idx));
      renderCoins(false);
    });
  });

  function showBoardToast(message) {
    if (!boardToast) return;
    boardToast.textContent = message;
    boardToast.classList.remove("is-hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      boardToast.classList.add("is-hidden");
    }, 3000);
  }

  if (btnClearTime && customTimeInput) {
    btnClearTime.addEventListener("click", () => {
      customTimeInput.value = "";
    });
  }

  // 4. Pilihan durasi (preset & kustom) + tambah kegiatan baru
  if (durationPicker) {
    durationPicker.addEventListener("click", (e) => {
      const btn = e.target.closest(".dur-btn");
      if (!btn) return;
      selectedDuration = Number(btn.dataset.duration) || 60;
      if (customDurationInput) customDurationInput.value = "";
      durationPicker.querySelectorAll(".dur-btn").forEach((b) => b.classList.toggle("is-selected", b === btn));
    });
  }

  if (customDurationInput) {
    customDurationInput.addEventListener("input", () => {
      const val = Number(customDurationInput.value);
      if (!Number.isNaN(val) && val >= 5) {
        selectedDuration = Math.min(480, Math.round(val));
        if (durationPicker) {
          durationPicker.querySelectorAll(".dur-btn").forEach((b) => b.classList.remove("is-selected"));
        }
      }
    });
  }

  function hasOverlap(day, startMin, duration, ignoreBlockId = null) {
    const endMin = startMin + duration;
    return blocks.some((b) => {
      if (b.day !== day || b.id === ignoreBlockId) return false;
      const bEnd = b.startMin + b.duration;
      return startMin < bEnd && endMin > b.startMin;
    });
  }

  // Saran otomatis (demo) saat mengetik + izin pengguna mengubah kategori/beban
  function updateAutoSuggest() {
    if (!activityInput || !autoSuggestBox) return;
    const text = activityInput.value.trim();
    if (!text) {
      autoSuggestBox.classList.add("is-hidden");
      userOverrodeSuggest = false;
      return;
    }
    autoSuggestBox.classList.remove("is-hidden");
    const meta = detectActivityMeta(text, selectedDuration);
    if (!userOverrodeSuggest) {
      if (suggestCategory) suggestCategory.value = meta.category;
      if (suggestLoad) suggestLoad.value = meta.beban;
    }
    if (autoSuggestReason) autoSuggestReason.textContent = meta.alasan;
  }

  if (activityInput) {
    activityInput.addEventListener("input", () => {
      userOverrodeSuggest = false;
      updateAutoSuggest();
    });
  }

  if (suggestCategory) {
    suggestCategory.addEventListener("change", () => {
      userOverrodeSuggest = true;
    });
  }
  if (suggestLoad) {
    suggestLoad.addEventListener("change", () => {
      userOverrodeSuggest = true;
    });
  }

  function addActivity() {
    if (!activityInput) return;
    const title = activityInput.value.trim();
    if (!title) {
      activityInput.focus();
      showBoardToast("Tulis nama kegiatannya dulu ya.");
      return;
    }

    const meta = detectActivityMeta(title, selectedDuration);
    const chosenCat = suggestCategory ? suggestCategory.value : meta.category;
    const chosenLoad = suggestLoad ? suggestLoad.value : meta.beban;

    const newItem = {
      id: `act-${Date.now()}`,
      title,
      duration: selectedDuration,
      category: chosenCat,
      beban: chosenLoad,
      iconKey: meta.iconKey,
      coinText: formatCoinLabel(chosenCat, chosenLoad, selectedDuration),
    };

    activities = [newItem, ...activities];
    saveJson(STORAGE_ACTIVITIES, activities);
    activityInput.value = "";
    userOverrodeSuggest = false;
    updateAutoSuggest();
    renderActivities();

    // Jika jam mulai kustom diisi, langsung masukkan ke area jamnya di papan
    const customMins = customTimeInput ? parseTimeInput(customTimeInput.value) : null;
    if (customMins !== null) {
      const clampedStart = Math.max(START_HOUR * 60, Math.min(customMins, END_HOUR * 60 - newItem.duration));
      if (hasOverlap(selectedDay, clampedStart, newItem.duration)) {
        showBoardToast("Slot jam tersebut sudah terisi, coba pilih jam lain ya.");
      } else {
        const newBlock = {
          id: `blk-${Date.now()}`,
          day: selectedDay,
          startMin: clampedStart,
          duration: newItem.duration,
          title: newItem.title,
          category: newItem.category,
          beban: newItem.beban,
        };
        blocks.push(newBlock);
        lastLandedBlockId = newBlock.id;
        saveJson(STORAGE_BLOCKS, blocks);
        renderBlocks();
      }
      customTimeInput.value = "";
    }
  }

  if (btnAddActivity) btnAddActivity.addEventListener("click", addActivity);
  if (activityInput) {
    activityInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") addActivity();
    });
  }

  // 5. Render daftar kegiatan di panel kiri
  function renderActivities() {
    if (!activityList) return;
    activityList.innerHTML = "";
    activities.forEach((act) => {
      const iconKey = act.iconKey || detectActivityMeta(act.title, act.duration).iconKey;
      const card = document.createElement("article");
      card.className = `activity-card cat-${act.category || "lainnya"}`;
      if (tapSelectedActivityId === act.id) card.classList.add("is-tap-selected");
      card.draggable = true;
      card.dataset.activityId = act.id;

      card.innerHTML = `
        <span class="cat-icon" aria-hidden="true">${ICONS[iconKey] || ICONS.clock}</span>
        <div class="card-body">
          <div class="card-meta">
            <span class="card-dur">${formatDuration(act.duration)}</span>
            <span class="cat-badge">${CATEGORY_LABELS[act.category] || "Lainnya"}</span>
          </div>
          <div class="card-title"></div>
        </div>
        <span class="card-coin">${act.coinText || "0 koin"}</span>
      `;
      card.querySelector(".card-title").textContent = act.title;

      card.addEventListener("dragstart", (e) => {
        dragPayload = { kind: "activity", id: act.id };
        e.dataTransfer.effectAllowed = "copy";
        e.dataTransfer.setData("text/plain", act.id);
      });

      card.addEventListener("dragend", () => {
        dragPayload = null;
        clearDropTargets();
      });

      card.addEventListener("click", () => {
        tapSelectedActivityId = tapSelectedActivityId === act.id ? null : act.id;
        renderActivities();
      });

      activityList.appendChild(card);
    });
  }

  // 6. Drag bebas tanpa batasan 30 menit (presisi per menit)
  function clearDropTargets() {
    document.querySelectorAll(".board-cell.is-drop-target").forEach((c) => c.classList.remove("is-drop-target"));
  }

  function calcFreeStartMinutes(hour, offsetY) {
    const minsInHour = Math.max(0, Math.min(59, Math.round((offsetY / ROW_HEIGHT) * 60)));
    return hour * 60 + minsInHour;
  }

  function placeOrMoveBlock(day, rawStartMin) {
    if (!dragPayload) return;

    const minStart = START_HOUR * 60;
    const maxEnd = END_HOUR * 60;

    if (dragPayload.kind === "activity") {
      const act = activities.find((a) => a.id === dragPayload.id);
      if (!act) return;
      const startMin = Math.max(minStart, Math.min(rawStartMin, maxEnd - act.duration));

      if (hasOverlap(day, startMin, act.duration)) {
        showBoardToast("Slot ini sudah terisi, coba geser ke jam lain ya.");
        return;
      }

      const newBlock = {
        id: `blk-${Date.now()}`,
        day,
        startMin,
        duration: act.duration,
        title: act.title,
        category: act.category || "lainnya",
        beban: act.beban || detectActivityMeta(act.title, act.duration).beban,
      };
      blocks.push(newBlock);
      lastLandedBlockId = newBlock.id;
      selectedBlockId = null;
      saveJson(STORAGE_BLOCKS, blocks);
      renderBlocks();
    } else if (dragPayload.kind === "block") {
      const blk = blocks.find((b) => b.id === dragPayload.id);
      if (!blk) return;
      const startMin = Math.max(minStart, Math.min(rawStartMin, maxEnd - blk.duration));

      if (hasOverlap(day, startMin, blk.duration, blk.id)) {
        showBoardToast("Slot ini sudah terisi, jadi kegiatan kembali ke posisi awal ya.");
        return;
      }

      blk.day = day;
      blk.startMin = startMin;
      lastLandedBlockId = blk.id;
      selectedBlockId = null;
      saveJson(STORAGE_BLOCKS, blocks);
      renderBlocks();
    }
  }

  if (boardGrid && boardBlocksOverlay) {
    for (let hour = START_HOUR; hour < END_HOUR; hour++) {
      const row = document.createElement("div");
      row.className = "board-row";

      const timeLabel = document.createElement("div");
      timeLabel.className = "time-label";
      timeLabel.textContent = `${String(hour).padStart(2, "0")}.00`;
      row.appendChild(timeLabel);

      for (let day = 0; day < 7; day++) {
        const cell = document.createElement("div");
        cell.className = "board-cell";
        cell.dataset.day = String(day);
        cell.dataset.hour = String(hour);

        cell.addEventListener("dragover", (e) => {
          if (!dragPayload) return;
          e.preventDefault();
          clearDropTargets();
          cell.classList.add("is-drop-target");
        });

        cell.addEventListener("dragleave", () => {
          cell.classList.remove("is-drop-target");
        });

        cell.addEventListener("drop", (e) => {
          e.preventDefault();
          clearDropTargets();
          const rect = cell.getBoundingClientRect();
          const offsetY = e.clientY - rect.top;
          const startMin = calcFreeStartMinutes(hour, offsetY);
          placeOrMoveBlock(day, startMin);
          dragPayload = null;
        });

        cell.addEventListener("click", (e) => {
          if (!tapSelectedActivityId) return;
          const rect = cell.getBoundingClientRect();
          const offsetY = e.clientY - rect.top;
          const startMin = calcFreeStartMinutes(hour, offsetY);
          dragPayload = { kind: "activity", id: tapSelectedActivityId };
          placeOrMoveBlock(day, startMin);
          dragPayload = null;
          tapSelectedActivityId = null;
          renderActivities();
        });

        row.appendChild(cell);
      }

      boardGrid.appendChild(row);
    }
  }

  // 7. Render blok jadwal + edit jam langsung dengan Enter
  function renderBlocks() {
    if (!boardBlocksOverlay) return;
    boardBlocksOverlay.innerHTML = "";

    if (emptyBoardHint) {
      emptyBoardHint.classList.toggle("is-hidden", blocks.length > 0);
    }

    const dayCols = [];
    for (let d = 0; d < 7; d++) {
      const col = document.createElement("div");
      col.className = "board-day-col";
      boardBlocksOverlay.appendChild(col);
      dayCols.push(col);
    }

    blocks.forEach((blk) => {
      const col = dayCols[blk.day];
      if (!col) return;

      const topPx = ((blk.startMin - START_HOUR * 60) / 60) * ROW_HEIGHT;
      const heightPx = Math.max(20, (blk.duration / 60) * ROW_HEIGHT - 2);

      const el = document.createElement("div");
      el.className = `schedule-block cat-${blk.category || "lainnya"}`;
      if (blk.duration <= 30) el.classList.add("is-compact");
      if (blk.id === lastLandedBlockId) el.classList.add("is-landing");
      if (blk.id === selectedBlockId) el.classList.add("is-selected-block");

      el.style.top = `${topPx}px`;
      el.style.height = `${heightPx}px`;
      el.draggable = true;

      const endMin = blk.startMin + blk.duration;
      el.innerHTML = `
        <div class="block-title"></div>
        <div class="block-time">${formatTime(blk.startMin)}–${formatTime(endMin)}</div>
        <div class="block-actions">
          <input type="time" class="block-time-input" value="${formatTime(blk.startMin, ":")}" aria-label="Ubah jam mulai" />
          <input type="number" class="block-dur-input" min="5" max="480" step="5" value="${blk.duration}" aria-label="Ubah durasi menit" title="Durasi (menit)" />
          <button type="button" class="block-delete-btn">Hapus</button>
        </div>
      `;
      el.querySelector(".block-title").textContent = blk.title;

      const timeInput = el.querySelector(".block-time-input");
      const durInput = el.querySelector(".block-dur-input");

      function applyBlockEdit() {
        const newStart = timeInput ? parseTimeInput(timeInput.value) : blk.startMin;
        const rawDur = durInput ? Number(durInput.value) : blk.duration;
        const newDur = !Number.isNaN(rawDur) && rawDur >= 5 ? Math.min(480, Math.round(rawDur)) : blk.duration;
        if (newStart === null) return;
        const clampedStart = Math.max(START_HOUR * 60, Math.min(newStart, END_HOUR * 60 - newDur));
        if (hasOverlap(blk.day, clampedStart, newDur, blk.id)) {
          showBoardToast("Slot jam tersebut sudah terisi, coba jam atau durasi lain ya.");
          return;
        }
        blk.startMin = clampedStart;
        blk.duration = newDur;
        lastLandedBlockId = blk.id;
        selectedBlockId = null;
        saveJson(STORAGE_BLOCKS, blocks);
        renderBlocks();
      }

      [timeInput, durInput].forEach((inp) => {
        if (!inp) return;
        inp.addEventListener("click", (e) => e.stopPropagation());
        inp.addEventListener("keydown", (e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          e.stopPropagation();
          applyBlockEdit();
        });
      });

      el.addEventListener("dragstart", (e) => {
        dragPayload = { kind: "block", id: blk.id };
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", blk.id);
      });

      el.addEventListener("dragend", () => {
        dragPayload = null;
        clearDropTargets();
      });

      el.addEventListener("click", (e) => {
        if (e.target.closest(".block-delete-btn")) {
          blocks = blocks.filter((b) => b.id !== blk.id);
          if (selectedBlockId === blk.id) selectedBlockId = null;
          saveJson(STORAGE_BLOCKS, blocks);
          renderBlocks();
          return;
        }
        selectedBlockId = selectedBlockId === blk.id ? null : blk.id;
        lastLandedBlockId = null;
        renderBlocks();
      });

      col.appendChild(el);
    });

    lastLandedBlockId = null;
    renderCoins(true);
  }

  // 7b. Hitung & render Koin Energi per hari + efek koin memantul 420 ms
  function computeDayCoins(day) {
    let cost = 0;
    let recovery = 0;
    blocks.forEach((b) => {
      if (b.day !== day) return;
      const hours = b.duration / 60;
      if (b.category === "istirahat") {
        recovery += hours * ATURAN.PULIH_ISTIRAHAT_PER_JAM;
      } else {
        const beban = b.beban || detectActivityMeta(b.title, b.duration).beban;
        cost += hours * (ATURAN.TARIF_BEBAN[beban] ?? 0);
      }
    });
    const netUsed = Math.max(0, cost - recovery);
    const remaining = Math.max(0, Math.round((ATURAN.KAPASITAS_KOIN - netUsed) * 10) / 10);
    return {
      remaining,
      isDense: netUsed > ATURAN.KAPASITAS_KOIN,
    };
  }

  function renderCoins(animateChange) {
    dayChipButtons.forEach((btn, idx) => {
      const badge = btn.querySelector(".day-coin");
      if (!badge) return;
      const info = computeDayCoins(idx);
      badge.textContent = `${info.remaining}/${ATURAN.KAPASITAS_KOIN}`;
    });

    const activeInfo = computeDayCoins(selectedDay);
    const filledCount = Math.floor(activeInfo.remaining);

    if (coinCount) {
      coinCount.textContent = `${activeInfo.remaining}/${ATURAN.KAPASITAS_KOIN}`;
    }

    if (coinDenseNote) {
      coinDenseNote.classList.toggle("is-hidden", !activeInfo.isDense);
    }

    if (coinRow) {
      const dots = Array.from(coinRow.querySelectorAll(".coin-dot"));
      const prevFilled = lastRenderedCoins === null ? filledCount : lastRenderedCoins;
      dots.forEach((dot, idx) => {
        const shouldFill = idx < filledCount;
        dot.classList.toggle("is-filled", shouldFill);
        dot.classList.remove("is-bouncing");
        if (animateChange && ((idx >= filledCount && idx < prevFilled) || (idx >= prevFilled && idx < filledCount))) {
          void dot.offsetWidth;
          dot.classList.add("is-bouncing");
        }
      });
    }

    lastRenderedCoins = filledCount;
  }

  // 8. Navigasi tab + penanda pil emas bergeser (260 ms)
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const tabIndicator = document.getElementById("tabIndicator");
  const tabPanels = {
    papan: document.getElementById("tab-papan"),
    koin: document.getElementById("tab-koin"),
    tiket: document.getElementById("tab-tiket"),
    scan: document.getElementById("tab-scan"),
  };

  function moveIndicator(activeBtn) {
    if (!tabIndicator || !activeBtn) return;
    tabIndicator.style.width = `${activeBtn.offsetWidth}px`;
    tabIndicator.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      Object.entries(tabPanels).forEach(([key, panel]) => {
        if (panel) panel.classList.toggle("is-hidden", key !== target);
      });
      moveIndicator(btn);
    });
  });

  window.addEventListener("load", () => moveIndicator(document.querySelector(".tab-btn.is-active")));
  window.addEventListener("resize", () => moveIndicator(document.querySelector(".tab-btn.is-active")));

  // 9. Laci panel kiri untuk layar ponsel
  const drawerToggle = document.getElementById("drawerToggle");
  const panelLeft = document.getElementById("panelLeft");
  if (drawerToggle && panelLeft) {
    drawerToggle.addEventListener("click", () => {
      const isOpen = panelLeft.classList.toggle("is-open");
      drawerToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  // 10. Jeda animasi latar saat tab tersembunyi
  function syncVisibility() {
    root.dataset.paused = document.hidden ? "true" : "false";
  }
  document.addEventListener("visibilitychange", syncVisibility);
  syncVisibility();

  // Render awal
  renderActivities();
  renderBlocks();

  // ====================================================
  // TAHAP 4 — SCAN FOTO
  // ====================================================
  (function initScan() {
    const scanFileInput   = document.getElementById("scanFileInput");
    const scanPreviewWrap = document.getElementById("scanPreviewWrap");
    const scanPreviewImg  = document.getElementById("scanPreviewImg");
    const scanLineOverlay = document.getElementById("scanLineOverlay");
    const scanStatus      = document.getElementById("scanStatus");
    const btnScanUlang    = document.getElementById("btnScanUlang");
    const scanUploadLabel = document.getElementById("scanUploadLabel");

    if (!scanFileInput) return;

    function resetScan() {
      scanPreviewWrap.classList.add("is-hidden");
      scanLineOverlay.classList.add("is-hidden");
      scanStatus.textContent = "";
      scanStatus.classList.remove("is-active");
      btnScanUlang.classList.add("is-hidden");
      scanUploadLabel.classList.remove("is-hidden");
      scanFileInput.value = "";
    }

    function placeDemoBlocks() {
      const jadwal = window.LARAS_JADWAL;
      if (!jadwal || !jadwal.length) return;

      // Parse startTime hh:mm → minutes
      function toMin(t) {
        const [h, m] = t.split(":").map(Number);
        return h * 60 + m;
      }

      // Remove existing blocks for selected day first (avoid overcrowding demo)
      blocks = blocks.filter((b) => b.day !== selectedDay);

      jadwal.forEach((item, i) => {
        const startMin = toMin(item.startTime);
        // Brief delay between each block appearing
        setTimeout(() => {
          const id = "scan_" + Date.now() + "_" + i;
          const meta = detectActivityMeta(item.title);
          const newBlock = {
            id,
            day: selectedDay,
            startMin,
            duration: item.duration,
            title: item.title,
            category: item.category || meta.category,
            beban: item.beban || meta.beban,
            iconKey: meta.iconKey,
          };
          blocks.push(newBlock);
          if (i === jadwal.length - 1) {
            saveJson(STORAGE_BLOCKS, blocks);
            renderBlocks();
            // Switch to Papan tab
            const papanBtn = document.querySelector(".tab-btn[data-tab='papan']");
            if (papanBtn) papanBtn.click();
            scanStatus.textContent = "✅ Jadwal berhasil dimuat ke papan!";
            scanStatus.classList.add("is-active");
            btnScanUlang.classList.remove("is-hidden");
          }
        }, i * 80);
      });
    }

    scanFileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;

      // Show preview
      const url = URL.createObjectURL(file);
      scanPreviewImg.src = url;
      scanPreviewWrap.classList.remove("is-hidden");
      scanUploadLabel.classList.add("is-hidden");
      scanStatus.textContent = "Membaca tulisanmu…";
      scanStatus.classList.add("is-active");

      // Start scan line animation
      scanLineOverlay.classList.remove("is-hidden");
      // Reset animation by cloning scan-line
      const oldLine = scanLineOverlay.querySelector(".scan-line");
      if (oldLine) {
        const newLine = oldLine.cloneNode(true);
        scanLineOverlay.replaceChild(newLine, oldLine);
      }

      // After 2.2 s, place demo blocks
      setTimeout(() => {
        scanLineOverlay.classList.add("is-hidden");
        scanStatus.textContent = "Memasukkan kegiatan ke papan…";
        placeDemoBlocks();
      }, 2200);
    });

    if (btnScanUlang) {
      btnScanUlang.addEventListener("click", resetScan);
    }
  })();

  // ====================================================
  // TAHAP 5 — KOIN ENERGI TAB (renderKoinTab)
  // ====================================================
  const koinWeekGrid    = document.getElementById("koinWeekGrid");
  const koinTodayDetail = document.getElementById("koinTodayDetail");
  const DAY_NAMES_SHORT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

  function renderKoinTab() {
    if (!koinWeekGrid) return;
    koinWeekGrid.innerHTML = "";
    DAY_NAMES_SHORT.forEach((name, idx) => {
      const info = computeDayCoins(idx);
      const pct  = Math.round((info.remaining / ATURAN.KAPASITAS_KOIN) * 100);
      const card = document.createElement("div");
      card.className = "koin-day-card" + (idx === selectedDay ? " is-today-card" : "");
      card.innerHTML = `
        <span class="koin-day-name">${name}</span>
        <span class="koin-day-remaining">${info.remaining}</span>
        <span class="koin-day-label">sisa</span>
        <div class="koin-day-bar-wrap">
          <div class="koin-day-bar" style="width:${pct}%"></div>
        </div>`;
      koinWeekGrid.appendChild(card);
    });

    // Detail hari ini
    if (!koinTodayDetail) return;
    const todayBlocks = blocks.filter((b) => b.day === selectedDay);
    let totalCost = 0, totalRecovery = 0;

    koinTodayDetail.innerHTML = `<p class="koin-detail-title">Detail — ${DAY_NAMES_SHORT[selectedDay]}</p>`;
    if (todayBlocks.length === 0) {
      koinTodayDetail.innerHTML += `<p style="font-size:0.82rem;color:var(--clr-text-muted)">Belum ada kegiatan di hari ini.</p>`;
    } else {
      todayBlocks.forEach((blk) => {
        const jam  = blk.duration / 60;
        const tarif = ATURAN.TARIF_BEBAN[blk.beban] ?? 0;
        const isRest = blk.category === "istirahat";
        const cost    = isRest ? 0 : tarif * jam;
        const recover = isRest ? ATURAN.PULIH_ISTIRAHAT_PER_JAM * jam : 0;
        totalCost     += cost;
        totalRecovery += recover;
        const badge = isRest
          ? `<span class="koin-detail-val is-gold">+${recover.toFixed(1)} pulih</span>`
          : `<span class="koin-detail-val">${cost > 0 ? "-" : ""}${cost.toFixed(1)} koin</span>`;
        const row = document.createElement("div");
        row.className = "koin-detail-row";
        row.innerHTML = `<span>${blk.title} (${blk.duration} mnt, ${blk.beban})</span>${badge}`;
        koinTodayDetail.appendChild(row);
      });
      const net = Math.max(0, totalCost - totalRecovery);
      const remaining = Math.max(0, ATURAN.KAPASITAS_KOIN - net);
      const summary = document.createElement("div");
      summary.className = "koin-detail-row";
      summary.innerHTML = `<strong>Total sisa koin hari ini</strong><span class="koin-detail-val is-gold">${remaining.toFixed(1)} / ${ATURAN.KAPASITAS_KOIN}</span>`;
      koinTodayDetail.appendChild(summary);
    }
  }

  // Re-render koin tab when it becomes visible
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.tab === "koin") renderKoinTab();
    });
  });
  renderKoinTab();

  // ====================================================
  // TAHAP 5 — TIKETING TAB
  // ====================================================
  (function initTiket() {
    const STORAGE_TIKET   = "laras_tiket_v1";
    const tiketNama       = document.getElementById("tiketNama");
    const tiketTarget     = document.getElementById("tiketTarget");
    const tiketDurasi     = document.getElementById("tiketDurasi");
    const tiketSaksi      = document.getElementById("tiketSaksi");
    const btnTiketSaksi   = document.getElementById("btnTiketSaksi");
    const tiketSaksiStatus= document.getElementById("tiketSaksiStatus");
    const tiketCheckWrap  = document.getElementById("tiketCheckWrap");
    const tiketDone       = document.getElementById("tiketDone");
    const tiketList       = document.getElementById("tiketList");

    if (!tiketNama) return;

    let tikets = loadJson(STORAGE_TIKET, []);
    let saksiSigned = false;

    function renderTikets() {
      if (!tiketList) return;
      tiketList.innerHTML = "";
      if (!tikets.length) {
        tiketList.innerHTML = `<p class="tiket-empty">Belum ada tiket. Buat yang pertama!</p>`;
        return;
      }
      [...tikets].reverse().forEach((t) => {
        const card = document.createElement("div");
        card.className = "tiket-card";
        card.innerHTML = `
          <div class="tiket-card-info">
            <div class="tiket-card-nama">${t.nama} · Saksi: ${t.saksi}</div>
            <div class="tiket-card-target">${t.target}</div>
            <div class="tiket-card-meta">${t.durasi} menit · ${t.tanggal}</div>
          </div>
          <span class="tiket-card-status">${t.done ? "✅" : "⏳"}</span>`;
        tiketList.appendChild(card);
      });
    }

    btnTiketSaksi.addEventListener("click", () => {
      const saksiVal = tiketSaksi.value.trim();
      if (!saksiVal) {
        tiketSaksiStatus.textContent = "Isi nama saksi dulu ya!";
        tiketSaksi.focus();
        return;
      }
      saksiSigned = true;
      btnTiketSaksi.classList.add("is-signed");
      btnTiketSaksi.textContent = `✅ ${saksiVal} sudah tanda tangan`;
      tiketSaksiStatus.textContent = "Saksi sudah tanda tangan. Kamu bisa mulai!";
      tiketCheckWrap.setAttribute("aria-disabled", "false");
      tiketDone.disabled = false;
    });

    tiketDone.addEventListener("change", () => {
      if (!saksiSigned) return;
      const nama   = tiketNama.value.trim() || "Anonim";
      const target = tiketTarget.value.trim() || "(tanpa target)";
      const dur    = parseInt(tiketDurasi.value, 10) || 20;
      const saksi  = tiketSaksi.value.trim() || "—";
      const now    = new Date();
      const tanggal= `${now.getDate()}/${now.getMonth()+1}/${now.getFullYear()} ${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;

      tikets.push({ nama, target, durasi: dur, saksi, tanggal, done: tiketDone.checked });
      saveJson(STORAGE_TIKET, tikets);
      renderTikets();

      // Reset form
      tiketNama.value = "";
      tiketTarget.value = "";
      tiketDurasi.value = "20";
      tiketSaksi.value = "";
      saksiSigned = false;
      btnTiketSaksi.classList.remove("is-signed");
      btnTiketSaksi.textContent = "✍️ Tanda tangan saksi";
      tiketSaksiStatus.textContent = "";
      tiketCheckWrap.setAttribute("aria-disabled", "true");
      tiketDone.disabled = true;
      tiketDone.checked = false;
    });

    renderTikets();
  })();

})();
