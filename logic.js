/* =========================================================
   1. KONFIGURASI UTAMA (EDIT NAMA APLIKASI KALIAN DI SINI!)
========================================================= */
const CONFIG = {
  APP_NAME: "NamaAplikasimu", // Ganti dengan nama baru pilihan tim kalian
  APP_SUBTITLE: "Asisten AI Mahasiswa Freelancer",
  USER_NAME: "Raka Pratama",
  USER_EMAIL: "raka.demo@example.com",
  STORAGE_KEY: "agentic_freelance_demo_v1",
};

/* =========================================================
   2. DATA DUMMY AWAL (100% SINTETIS SESUAI ATURAN LOMBA)
========================================================= */
const INITIAL_STATE = {
  rateCard: [
    { key: "halaman_baru", label: "Tambah Halaman Baru (Katalog / Promo)", price: 350000 },
    { key: "fitur_keranjang_belanja", label: "Fitur Keranjang Belanja", price: 500000 },
    { key: "revisi_ekstra", label: "Revisi Ekstra (Di Luar Kuota)", price: 75000 },
    { key: "integrasi_whatsapp", label: "Integrasi Tombol Pesan WhatsApp", price: 150000 },
    { key: "desain_landing_page", label: "Pembuatan 1 Halaman Landing Page", price: 600000 },
  ],
  projects: [
    {
      id: "PRJ-001",
      title: "Website Landing Page Kedai Kopi Senja",
      clientName: "Budi Santoso (Kopi Senja)",
      clientEmail: "budi.kopisenja@demo.com",
      scopeItems: ["1 Halaman Landing Page Profil", "Tombol Pesan via WhatsApp", "Desain Responsif Mobile"],
      maxRevisions: 2,
      usedRevisions: 2,
      deadline: "2026-12-26",
    },
    {
      id: "PRJ-002",
      title: "Redesign Feed Instagram Toko Kue Mawar",
      clientName: "Sinta Wijaya (Kue Mawar)",
      clientEmail: "sinta.kuemawar@demo.com",
      scopeItems: ["12 Desain Feed Instagram", "3 Template Story"],
      maxRevisions: 2,
      usedRevisions: 1,
      deadline: "2026-12-28",
    },
  ],
  invoices: [
    {
      id: "INV-001",
      projectId: "PRJ-001",
      invoiceNo: "INV/2026/001",
      clientName: "Budi Santoso (Kopi Senja)",
      description: "DP 50% Website Landing Page",
      items: [{ label: "DP 50% Pembuatan Landing Page", price: 600000 }],
      amount: 600000,
      dueDate: "2026-12-10",
      status: "PAID",
    },
    {
      id: "INV-002",
      projectId: "PRJ-002",
      invoiceNo: "INV/2026/002",
      clientName: "Sinta Wijaya (Kue Mawar)",
      description: "Pelunasan Desain Feed Instagram (Telat 5 Hari)",
      items: [{ label: "Paket 12 Feed + 3 Story Instagram", price: 750000 }],
      amount: 750000,
      dueDate: "2026-12-14",
      status: "UNPAID",
    },
  ],
  schedules: [
    { id: "SCH-001", title: "Rapat & Persiapan Organisasi Kampus", range: "25–27 Des 2026", type: "KULIAH" },
    { id: "SCH-002", title: "Finalisasi Desain Toko Kue Mawar", range: "26–28 Des 2026", type: "PROYEK" },
  ],
  approvals: [],
};

const QUICK_EXAMPLES = {
  scope:
    "Mas, sekalian tambahin halaman katalog produk, fitur keranjang belanja, sama revisi warna logo ya, biar selesai bareng Jumat ini.",
  brief:
    "Halo kak, saya mau bikin website toko roti rumahan. Isinya landing page profil, halaman katalog produk, sama tombol pesan WhatsApp. Kira-kira estimasi biaya dan jadwalnya gimana ya?",
  overdue:
    "Cek semua tagihan invoice yang sudah lewat jatuh tempo minggu ini dan siapkan draf email pengingat pembayarannya.",
};

let state = loadState();

/* =========================================================
   3. FUNGSI UTILITAS & PENYIMPANAN LOKAL
========================================================= */
function loadState() {
  const saved = localStorage.getItem(CONFIG.STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return structuredClone(INITIAL_STATE);
    }
  }
  return structuredClone(INITIAL_STATE);
}

function saveState() {
  localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(state));
}

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3200);
}

/* =========================================================
   4. NAVIGASI HALAMAN
========================================================= */
const PAGE_META = {
  dashboard: ["Dashboard Proyek", "Pantau proyek aktif, kuota revisi, dan status tagihan."],
  agent: ["Ruang Kerja Agen AI", "Tempel pesan klien dan pantau eksekusi tool calling agen."],
  approvals: ["Approval Center (Human-in-the-Loop)", "Tinjau, edit, dan setujui sebelum aksi permanen dijalankan."],
  settings: ["Rate Card, Jadwal & Arsip PDF", "Sumber data acuan bagi agen AI saat menghitung biaya & jadwal."],
};

function switchPage(pageName) {
  document.querySelectorAll(".page-section").forEach((sec) => sec.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((btn) => btn.classList.remove("active"));

  document.getElementById(`page-${pageName}`).classList.add("active");
  document.querySelector(`.nav-btn[data-page="${pageName}"]`).classList.add("active");

  const [title, subtitle] = PAGE_META[pageName];
  document.getElementById("page-title").textContent = title;
  document.getElementById("page-subtitle").textContent = subtitle;
}

/* =========================================================
   5. RENDER TAMPILAN SEMUA HALAMAN
========================================================= */
function renderAll() {
  document.title = CONFIG.APP_NAME;
  document.getElementById("app-brand-name").textContent = CONFIG.APP_NAME;
  document.getElementById("app-brand-sub").textContent = CONFIG.APP_SUBTITLE;
  document.getElementById("sidebar-user-name").textContent = CONFIG.USER_NAME;

  const pendingCount = state.approvals.filter((a) => a.status === "WAITING_APPROVAL").length;
  const unpaidCount = state.invoices.filter((i) => i.status === "UNPAID").length;

  document.getElementById("nav-approval-badge").textContent = pendingCount;
  document.getElementById("stat-projects").textContent = state.projects.length;
  document.getElementById("stat-overdue").textContent = unpaidCount;
  document.getElementById("stat-pending").textContent = pendingCount;

  renderProjects();
  renderProjectSelect();
  renderApprovals();
  renderSettings();
}

function renderProjects() {
  const container = document.getElementById("project-list");
  container.innerHTML = state.projects
    .map((p) => {
      const isOut = p.usedRevisions >= p.maxRevisions;
      const revTag = isOut
        ? `<span class="tag tag-danger">Revisi: ${p.usedRevisions}/${p.maxRevisions} HABIS</span>`
        : `<span class="tag tag-success">Revisi: ${p.usedRevisions}/${p.maxRevisions}</span>`;
      return `
        <div class="project-item">
          <div>
            <strong>${p.title}</strong>
            <div class="project-meta">Klien: ${p.clientName} &bull; Deadline: ${p.deadline}</div>
            <div class="project-meta">Scope Awal: ${p.scopeItems.join(", ")}</div>
          </div>
          <div class="btn-row" style="align-items:center;">
            ${revTag}
            <button class="btn btn-outline btn-sm" onclick="openProjectInAgent('${p.id}')">
              Buka di Ruang Agen
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderProjectSelect() {
  const select = document.getElementById("agent-project-select");
  const prev = select.value;
  select.innerHTML = state.projects
    .map((p) => `<option value="${p.id}">${p.id}: ${p.title}</option>`)
    .join("");
  if (prev) select.value = prev;
}

function openProjectInAgent(projectId) {
  document.getElementById("agent-project-select").value = projectId;
  switchPage("agent");
}

function renderApprovals() {
  const container = document.getElementById("approval-list");
  if (state.approvals.length === 0) {
    container.innerHTML = `
      <div class="card empty-state">
        Belum ada antrean persetujuan. Jalankan Agen AI di menu <strong>Ruang Kerja Agen</strong> terlebih dahulu.
      </div>
    `;
    return;
  }

  container.innerHTML = state.approvals
    .map((item) => {
      const statusClass =
        item.status === "APPROVED" ? "approved" : item.status === "REJECTED" ? "rejected" : "";
      const statusBadge =
        item.status === "WAITING_APPROVAL"
          ? `<span class="tag tag-warn">WAITING_APPROVAL</span>`
          : item.status === "APPROVED"
          ? `<span class="tag tag-success">APPROVED &amp; DIEKSEKUSI</span>`
          : `<span class="tag tag-danger">DITOLAK MANUSIA</span>`;

      const isWaiting = item.status === "WAITING_APPROVAL";

      const feeRows = item.items
        .map(
          (row, idx) => `
          <div class="fee-row">
            <span>${row.label}</span>
            ${
              isWaiting
                ? `<input type="number" class="fee-input" data-approval="${item.id}" data-idx="${idx}" value="${row.price}" oninput="recalcApprovalTotal('${item.id}')" />`
                : `<strong>${formatRupiah(row.price)}</strong>`
            }
          </div>
        `
        )
        .join("");

      const actionArea = isWaiting
        ? `
          <div class="btn-row" style="justify-content:flex-end; margin-top:14px;">
            <button class="btn btn-danger btn-sm" onclick="handleDecision('${item.id}', 'REJECTED')">
              Tolak Rencana
            </button>
            <button class="btn btn-green btn-sm" onclick="handleDecision('${item.id}', 'APPROVED')">
              Setujui &amp; Eksekusi (Fase 2: PDF + Email)
            </button>
          </div>
        `
        : item.status === "APPROVED"
        ? `
          <div class="btn-row" style="justify-content:space-between; align-items:center; margin-top:14px;">
            <span class="tag tag-success">Email terkirim ke ${item.clientEmail} &amp; database diperbarui</span>
            <button class="btn btn-primary btn-sm" onclick="openPdfByInvoiceId('${item.generatedInvoiceId}')">
              Lihat &amp; Cetak PDF
            </button>
          </div>
        `
        : "";

      return `
        <div class="approval-card ${statusClass}" id="card-${item.id}">
          <div class="card-header">
            <div>
              <span class="tag tag-info">${item.actionLabel}</span>
              <strong style="margin-left:8px;">${item.projectTitle}</strong>
            </div>
            ${statusBadge}
          </div>

          <div class="scope-box">
            <strong>Ringkasan Analisis Agen:</strong><br />
            ${item.analysisSummary}
          </div>

          <div class="form-group">
            <label>Rincian Biaya ${isWaiting ? "(Bisa Diedit Sebelum Disetujui)" : ""}</label>
            ${feeRows}
            <div class="total-line">
              <span>Total Biaya</span>
              <span id="total-${item.id}">${formatRupiah(item.totalFee)}</span>
            </div>
          </div>

          <div class="form-group">
            <label>Usulan Jadwal / Tenggat</label>
            <input type="text" class="input-control" id="deadline-${item.id}" value="${item.proposedDeadline}" ${isWaiting ? "" : "disabled"} />
          </div>

          <div class="form-group">
            <label>Subjek Email ke Klien (${item.clientEmail})</label>
            <input type="text" class="input-control" id="subj-${item.id}" value="${item.emailSubject}" ${isWaiting ? "" : "disabled"} />
          </div>

          <div class="form-group">
            <label>Draf Isi Email</label>
            <textarea rows="4" class="input-control" id="body-${item.id}" ${isWaiting ? "" : "disabled"}>${item.emailBody}</textarea>
          </div>

          ${actionArea}
        </div>
      `;
    })
    .join("");
}

function renderSettings() {
  document.getElementById("ratecard-list").innerHTML = state.rateCard
    .map(
      (r, idx) => `
      <div class="list-row">
        <span>${r.label}</span>
        <input type="number" class="fee-input rate-edit-input" data-idx="${idx}" value="${r.price}" />
      </div>
    `
    )
    .join("");

  document.getElementById("schedule-list").innerHTML = state.schedules
    .map(
      (s) => `
      <div class="list-row">
        <div>
          <strong>${s.title}</strong>
          <div class="project-meta">${s.range}</div>
        </div>
        <span class="tag ${s.type === "KULIAH" ? "tag-warn" : "tag-info"}">${s.type}</span>
      </div>
    `
    )
    .join("");

  document.getElementById("invoice-archive-list").innerHTML = state.invoices
    .map(
      (inv) => `
      <div class="list-row">
        <div>
          <strong>${inv.invoiceNo} &mdash; ${inv.clientName}</strong>
          <div class="project-meta">${inv.description} &bull; Jatuh Tempo: ${inv.dueDate}</div>
        </div>
        <div class="btn-row" style="align-items:center;">
          <strong>${formatRupiah(inv.amount)}</strong>
          <span class="tag ${inv.status === "PAID" ? "tag-success" : "tag-danger"}">${inv.status}</span>
          <button class="btn btn-outline btn-sm" onclick="openPdfByInvoiceId('${inv.id}')">PDF</button>
        </div>
      </div>
    `
    )
    .join("");
}

/* =========================================================
   6. FASE 1: SIMULASI TOOL CALLING AGEN AI (PLAN & STAGE)
========================================================= */
function appendLog(container, toolName, text, isPause = false) {
  const div = document.createElement("div");
  div.className = "log-step" + (isPause ? " pause" : "");
  div.innerHTML = `<span class="log-tool">[${toolName}]</span> ${text}`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function getRate(key) {
  const found = state.rateCard.find((r) => r.key === key);
  return found ? { label: found.label, price: found.price } : { label: key, price: 100000 };
}

async function runAgentPhase1() {
  const message = document.getElementById("agent-input").value.trim();
  const projectId = document.getElementById("agent-project-select").value;
  if (!message) {
    showToast("Masukkan pesan klien atau pilih salah satu tombol contoh dulu.");
    return;
  }

  const btn = document.getElementById("btn-run-agent");
  const logBox = document.getElementById("activity-log-container");
  const nextAction = document.getElementById("agent-next-action");

  btn.disabled = true;
  btn.textContent = "Agen Sedang Bekerja...";
  nextAction.classList.add("hidden");
  logBox.innerHTML = "";

  const project = state.projects.find((p) => p.id === projectId) || state.projects[0];
  const lower = message.toLowerCase();

  // Deteksi skenario dari input
  let mode = "SCOPE_ADDON";
  if (lower.includes("tagihan") || lower.includes("invoice") || lower.includes("jatuh tempo")) {
    mode = "INVOICE_REMINDER";
  } else if (lower.includes("mau bikin") || lower.includes("proposal") || lower.includes("estimasi")) {
    mode = "NEW_PROPOSAL";
  }

  appendLog(logBox, "task_decomposition", "Memecah instruksi pengguna menjadi langkah investigasi terurut...");
  await delay(500);

  let staged = null;

  if (mode === "INVOICE_REMINDER") {
    const overdue = state.invoices.filter((i) => i.status === "UNPAID");
    const targetInv = overdue[0] || state.invoices[0];
    appendLog(logBox, "get_overdue_invoices()", `Ditemukan ${overdue.length} tagihan belum lunas: ${targetInv.invoiceNo} (${formatRupiah(targetInv.amount)}).`);
    await delay(550);

    appendLog(logBox, "draft_followup_tone()", "Keterlambatan >3 hari terdeteksi. Menyiapkan nada pengingat sopan & profesional.");
    await delay(500);

    staged = {
      id: "APR-" + Date.now().toString().slice(-4),
      actionType: "INVOICE_REMINDER",
      actionLabel: "AUDIT TAGIHAN TELAT",
      projectId: targetInv.projectId,
      projectTitle: `${targetInv.invoiceNo} - ${targetInv.clientName}`,
      clientName: targetInv.clientName,
      clientEmail: "sinta.kuemawar@demo.com",
      analysisSummary: `Tagihan <strong>${targetInv.invoiceNo}</strong> (${targetInv.description}) melewati jatuh tempo ${targetInv.dueDate}. Draf pengingat telah disiapkan.`,
      items: targetInv.items.map((x) => ({ ...x })),
      totalFee: targetInv.amount,
      proposedDeadline: "Pengingat Pembayaran Segera",
      emailSubject: `Pengingat Pembayaran Invoice ${targetInv.invoiceNo}`,
      emailBody: `Halo ${targetInv.clientName},\n\nSemoga sehat selalu. Izin mengingatkan kembali terkait tagihan ${targetInv.invoiceNo} sebesar ${formatRupiah(targetInv.amount)} dengan jatuh tempo ${targetInv.dueDate}. Lampiran PDF invoice kami sertakan kembali untuk memudahkan proses transfer.\n\nTerima kasih banyak,\n${CONFIG.USER_NAME}`,
      status: "WAITING_APPROVAL",
      existingInvoiceId: targetInv.id,
    };
  } else if (mode === "NEW_PROPOSAL") {
    const items = [
      getRate("desain_landing_page"),
      getRate("halaman_baru"),
      getRate("integrasi_whatsapp"),
    ];
    const total = items.reduce((sum, x) => sum + x.price, 0);

    appendLog(logBox, "extract_brief()", "Mengekstrak 3 deliverables utama dari brief mentah calon klien.");
    await delay(500);
    appendLog(logBox, "calculate_addon_fee()", `Kalkulasi deterministik via Rate Card: Total estimasi ${formatRupiah(total)}.`);
    await delay(550);
    appendLog(logBox, "check_calendar_slots()", "Slot 25–28 Des padat (Kuliah & Proyek). Estimasi selesai aman: 2027-01-05.");
    await delay(500);

    staged = {
      id: "APR-" + Date.now().toString().slice(-4),
      actionType: "NEW_PROPOSAL",
      actionLabel: "BRIEF KE PROPOSAL",
      projectId: "PRJ-NEW",
      projectTitle: "Proposal Baru — Website Toko Roti Rumahan",
      clientName: "Calon Klien (Toko Roti)",
      clientEmail: "calon.klien@demo.com",
      analysisSummary: `Agen memecah brief menjadi 3 item kerja berdasarkan Rate Card dan menjadwalkan target selesai agar tidak bentrok dengan jadwal kampus.`,
      items,
      totalFee: total,
      proposedDeadline: "2027-01-05",
      emailSubject: "Proposal Penawaran & Estimasi Jadwal Pembuatan Website",
      emailBody: `Halo Kak,\n\nTerima kasih sudah menghubungi saya. Berdasarkan kebutuhan website yang disampaikan, estimasi biaya pengerjaan sebesar ${formatRupiah(total)} dengan target selesai pada 5 Januari 2027.\n\nRincian lengkap saya lampirkan dalam dokumen PDF Proposal.\n\nSalam hangat,\n${CONFIG.USER_NAME}`,
      status: "WAITING_APPROVAL",
    };
  } else {
    // Default: SCOPE_ADDON (Anti-Scope Creep)
    appendLog(
      logBox,
      "get_project_scope()",
      `Kontrak ${project.id}: [${project.scopeItems.join(", ")}]. Sisa revisi: ${project.usedRevisions}/${project.maxRevisions}.`
    );
    await delay(550);

    const detected = [];
    if (lower.includes("katalog") || lower.includes("halaman")) detected.push(getRate("halaman_baru"));
    if (lower.includes("keranjang") || lower.includes("cart")) detected.push(getRate("fitur_keranjang_belanja"));
    if (lower.includes("revisi") || lower.includes("logo") || lower.includes("warna")) detected.push(getRate("revisi_ekstra"));
    if (detected.length === 0) detected.push(getRate("halaman_baru"), getRate("revisi_ekstra"));

    const total = detected.reduce((sum, x) => sum + x.price, 0);
    appendLog(logBox, "calculate_addon_fee()", `${detected.length} item di luar kontrak awal terdeteksi. Total biaya tambahan: ${formatRupiah(total)}.`);
    await delay(550);

    appendLog(logBox, "check_calendar_slots()", "Jadwal 25–28 Des penuh (Rapat Kampus & Proyek lain). Deadline disarankan mundur ke 2026-12-30 (+4 hari).");
    await delay(500);

    staged = {
      id: "APR-" + Date.now().toString().slice(-4),
      actionType: "SCOPE_ADDON",
      actionLabel: "ANTI-SCOPE CREEP",
      projectId: project.id,
      projectTitle: project.title,
      clientName: project.clientName,
      clientEmail: project.clientEmail,
      analysisSummary: `<strong>Kontrak Awal:</strong> ${project.scopeItems.join(", ")} (Kuota revisi ${project.usedRevisions}/${project.maxRevisions}).<br /><strong>Temuan Agen:</strong> Terdapat ${detected.length} permintaan baru di luar kesepakatan awal.`,
      items: detected,
      totalFee: total,
      proposedDeadline: "2026-12-30 (+4 hari)",
      emailSubject: `Penyesuaian Scope & Estimasi Tambahan - ${project.title}`,
      emailBody: `Halo ${project.clientName},\n\nTerima kasih atas masukannya. Setelah saya cek kembali dengan perjanjian awal proyek, permintaan tambahan tersebut berada di luar cakupan paket awal. Berikut estimasi biaya tambahan sebesar ${formatRupiah(total)} dengan penyesuaian target selesai menjadi 30 Desember 2026.\n\nDetail rincian saya lampirkan pada PDF Add-on Invoice.\n\nTerima kasih,\n${CONFIG.USER_NAME}`,
      status: "WAITING_APPROVAL",
    };
  }

  appendLog(
    logBox,
    "stage_pending_action()",
    "BERHENTI! Draf disimpan ke Approval Center (WAITING_APPROVAL) menunggu otorisasi manusia.",
    true
  );

  state.approvals.unshift(staged);
  saveState();
  renderAll();

  btn.disabled = false;
  btn.textContent = "Jalankan Agen AI (Fase 1: Analisis & Siapkan Draf)";
  nextAction.classList.remove("hidden");
  showToast("Analisis selesai! Silakan tinjau di Approval Center.");
}

/* =========================================================
   7. FASE 2: KEPUTUSAN MANUSIA (APPROVE & EXECUTE)
========================================================= */
function recalcApprovalTotal(approvalId) {
  const inputs = document.querySelectorAll(`.fee-input[data-approval="${approvalId}"]`);
  let total = 0;
  inputs.forEach((inp) => {
    total += Number(inp.value) || 0;
  });
  document.getElementById(`total-${approvalId}`).textContent = formatRupiah(total);
}

function handleDecision(approvalId, decision) {
  const item = state.approvals.find((a) => a.id === approvalId);
  if (!item) return;

  if (decision === "REJECTED") {
    item.status = "REJECTED";
    saveState();
    renderAll();
    showToast("Rencana agen ditolak. Tidak ada aksi eksternal yang dijalankan.");
    return;
  }

  // Ambil nilai terbaru yang mungkin sudah diedit manusia
  const feeInputs = document.querySelectorAll(`.fee-input[data-approval="${approvalId}"]`);
  feeInputs.forEach((inp) => {
    const idx = Number(inp.dataset.idx);
    item.items[idx].price = Number(inp.value) || 0;
  });
  item.totalFee = item.items.reduce((sum, r) => sum + r.price, 0);
  item.proposedDeadline = document.getElementById(`deadline-${approvalId}`).value;
  item.emailSubject = document.getElementById(`subj-${approvalId}`).value;
  item.emailBody = document.getElementById(`body-${approvalId}`).value;

  // Eksekusi Fase 2: Terbitkan Invoice / Proposal & Update Jadwal
  let invId = item.existingInvoiceId;
  if (!invId) {
    const num = String(state.invoices.length + 1).padStart(3, "0");
    invId = `INV-${num}`;
    state.invoices.unshift({
      id: invId,
      projectId: item.projectId,
      invoiceNo: `INV/2026/${num}`,
      clientName: item.clientName,
      description: `${item.actionLabel}: ${item.projectTitle}`,
      items: item.items.map((x) => ({ ...x })),
      amount: item.totalFee,
      dueDate: item.proposedDeadline,
      status: "UNPAID",
    });
  }

  if (item.actionType !== "INVOICE_REMINDER") {
    state.schedules.unshift({
      id: "SCH-" + Date.now().toString().slice(-3),
      title: `Eksekusi ${item.actionLabel} — ${item.clientName}`,
      range: `Target: ${item.proposedDeadline}`,
      type: "PROYEK",
    });
  }

  item.status = "APPROVED";
  item.generatedInvoiceId = invId;
  saveState();
  renderAll();
  showToast("Disetujui! PDF berhasil dibuat, jadwal diperbarui & email demo terkirim.");
}

/* =========================================================
   8. MODAL PRATINJAU & CETAK PDF
========================================================= */
function openPdfByInvoiceId(invoiceId) {
  const inv = state.invoices.find((i) => i.id === invoiceId);
  if (!inv) return;

  const rowsHtml = inv.items
    .map(
      (r, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${r.label}</td>
        <td style="text-align:right;">${formatRupiah(r.price)}</td>
      </tr>
    `
    )
    .join("");

  document.getElementById("pdf-content").innerHTML = `
    <div style="display:flex; justify-content:space-between; border-bottom:2px solid #1b365d; padding-bottom:12px;">
      <div>
        <h2 style="color:#1b365d;">${CONFIG.APP_NAME}</h2>
        <p style="font-size:13px; color:#64748b;">Diterbitkan oleh: ${CONFIG.USER_NAME} (${CONFIG.USER_EMAIL})</p>
      </div>
      <div style="text-align:right;">
        <h3 style="color:#2a6f7b;">INVOICE / PENAWARAN</h3>
        <p style="font-size:13px;">No: <strong>${inv.invoiceNo}</strong></p>
      </div>
    </div>

    <div style="margin-top:16px; font-size:14px;">
      <p><strong>Kepada:</strong> ${inv.clientName}</p>
      <p><strong>Keterangan:</strong> ${inv.description}</p>
      <p><strong>Tenggat / Jadwal:</strong> ${inv.dueDate} &nbsp;|&nbsp; <strong>Status:</strong> ${inv.status}</p>
    </div>

    <table class="pdf-table">
      <thead>
        <tr>
          <th style="width:45px;">No</th>
          <th>Deskripsi Item Pekerjaan</th>
          <th style="width:160px; text-align:right;">Biaya</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
        <tr>
          <td colspan="2" style="text-align:right;"><strong>TOTAL</strong></td>
          <td style="text-align:right;"><strong>${formatRupiah(inv.amount)}</strong></td>
        </tr>
      </tbody>
    </table>

    <p style="font-size:12px; color:#64748b; margin-top:20px;">
      * Dokumen ini dibuat otomatis melalui ${CONFIG.APP_NAME} setelah diverifikasi dan disetujui oleh pemilik akun (Human-in-the-Loop). Seluruh data pada dokumen ini adalah data dummy untuk keperluan demonstrasi.
    </p>
  `;

  document.getElementById("pdf-modal").classList.remove("hidden");
}

/* =========================================================
   9. EVENT LISTENERS INISIALISASI
========================================================= */
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchPage(btn.dataset.page));
});

document.querySelectorAll(".chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("agent-input").value = QUICK_EXAMPLES[btn.dataset.example];
  });
});

document.getElementById("btn-run-agent").addEventListener("click", runAgentPhase1);

document.getElementById("btn-save-rates").addEventListener("click", () => {
  document.querySelectorAll(".rate-edit-input").forEach((inp) => {
    const idx = Number(inp.dataset.idx);
    state.rateCard[idx].price = Number(inp.value) || 0;
  });
  saveState();
  showToast("Daftar Rate Card berhasil diperbarui!");
});

document.getElementById("btn-reset-demo").addEventListener("click", () => {
  state = structuredClone(INITIAL_STATE);
  saveState();
  document.getElementById("activity-log-container").innerHTML =
    '<div class="empty-state">Data demo sudah direset. Siap diuji ulang dari awal!</div>';
  document.getElementById("agent-next-action").classList.add("hidden");
  renderAll();
  showToast("Data demo berhasil dikembalikan ke awal.");
});

document.getElementById("btn-close-pdf").addEventListener("click", () => {
  document.getElementById("pdf-modal").classList.add("hidden");
});

document.getElementById("btn-print-pdf").addEventListener("click", () => {
  window.print();
});

// Jalankan render pertama kali
renderAll();