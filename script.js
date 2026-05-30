// ============================================================
//  SIRI ENTERPRISE — SCRIPT.JS
//  Sistem Informasi Rawat Inap
//  Seluruh data asli dipertahankan + logika diperkaya
// ============================================================

// --- DATA SIMULATION BERDASARKAN SOURCE 11 & 12 ---
// Seluruh struktur data asli dipertahankan penuh tanpa merusak relasi dan penamaan

const tb_operator = [
    { id: 1, nama: "Budi Santoso", user: "admin01" },
    { id: 2, nama: "Sari Dewi",   user: "op_sari"  }
];

const tb_biaya_pelayanan = [
    { kd: 'BP001', nama: 'Rawat Inap Kelas I',      biaya: 350000, ket: 'Per malam'       },
    { kd: 'BP002', nama: 'Rawat Inap Kelas II',     biaya: 200000, ket: 'Per malam'       },
    { kd: 'BP003', nama: 'Tindakan Operasi Kecil',  biaya: 500000, ket: 'Sekali tindakan' },
    { kd: 'BP004', nama: 'Konsultasi Dokter',        biaya:  75000, ket: 'Per kunjungan'  }
];

const tb_pasien_masuk = [
    {
        reg: 'REG2024001', nama: 'Andi Wijaya',  sex: 'L', umur: 34,
        tgl_masuk: '2024-07-01', diagnosa: 'Demam Berdarah Dengue (DBD)',
        status: 'BPJS', penjamin: 'BPJS Kesehatan', id_op: 1
    },
    {
        reg: 'REG2024002', nama: 'Siti Rahayu', sex: 'P', umur: 39,
        tgl_masuk: '2024-07-03', diagnosa: 'Patah Tulang',
        status: 'Umum', penjamin: 'Pribadi', id_op: 2
    }
];

const tb_pasien_keluar = [
    {
        kode: 'KEL2024001', reg: 'REG2024001', tgl_keluar: '2024-07-05',
        lama: 4, kd_pel: 'BP001', total: 1400000, id_op: 1
    },
    {
        kode: 'KEL2024002', reg: 'REG2024002', tgl_keluar: '2024-07-08',
        lama: 5, kd_pel: 'BP002', total: 1000000, id_op: 2
    }
];

// ============================================================
//  LOGIC FUNCTIONS
// ============================================================

/**
 * Fungsi inisialisasi utama aplikasi
 */
function initApp() {
    renderDashboard();
    renderPasienMasuk();
    renderPasienKeluar();
    renderLayanan();
    renderLaporanDetail();
    updateKPIStrip();
    initFormEvent();
    initSearchEvent();
    initSidebarToggle();

    // Konfigurasi tanggal lokal Indonesia
    const elDate = document.getElementById('current-date');
    if (elDate) {
        elDate.innerText = new Date().toLocaleDateString('id-ID', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
    }
}

// ============================================================
//  NAVIGASI TAB — Logika Alih Tab dan Navigasi Sidebar
// ============================================================
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function (e) {
        e.preventDefault();
        const target = this.getAttribute('data-target');

        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));

        const activeView = document.getElementById(target);
        if (activeView) activeView.classList.add('active');
        this.classList.add('active');

        const titleEl = document.getElementById('content-title');
        if (titleEl) titleEl.innerText = this.querySelector('.nav-label').innerText;

        // Tutup sidebar di mobile setelah navigasi
        if (window.innerWidth <= 900) closeMobileSidebar();
    });
});

// ============================================================
//  UPDATE KPI STRIP — Kartu Statistik Ringkasan Atas
// ============================================================
function updateKPIStrip() {
    const totalPendapatan = tb_pasien_keluar.reduce((sum, p) => sum + p.total, 0);
    const elPendapatan = document.getElementById('stat-pendapatan');
    const elPasien     = document.getElementById('stat-pasien');
    const elKeluar     = document.getElementById('stat-keluar');
    const elLayanan    = document.getElementById('stat-layanan');

    if (elPendapatan) elPendapatan.innerText = `Rp ${totalPendapatan.toLocaleString('id-ID')}`;
    if (elPasien)     elPasien.innerText     = tb_pasien_masuk.length;
    if (elKeluar)     elKeluar.innerText     = tb_pasien_keluar.length;
    if (elLayanan)    elLayanan.innerText    = tb_biaya_pelayanan.length;
}

// ============================================================
//  RENDER DASHBOARD — Query Statis Pelayanan
//  Simulasi SQL: GROUP BY & HAVING COUNT >= 1
// ============================================================
function renderDashboard() {
    const statsBody = document.getElementById('body-stats');
    if (!statsBody) return;

    let totalPendapatan = 0;

    // Grouping & Filtering Logic (SQL Simulation — GROUP BY & HAVING COUNT >= 1)
    const stats = tb_biaya_pelayanan.map(pel => {
        const matchingPasien = tb_pasien_keluar.filter(p => p.kd_pel === pel.kd);
        const jumlah = matchingPasien.length;
        const total  = matchingPasien.reduce((sum, item) => sum + item.total, 0);
        totalPendapatan += total;
        return { nama: pel.nama, jumlah, total };
    }).filter(s => s.jumlah >= 1); // HAVING COUNT >= 1

    statsBody.innerHTML = stats.map(s => `
        <tr>
            <td><strong>${s.nama}</strong></td>
            <td>
                <span class="badge badge-bpjs">
                    <i class="fa-solid fa-user-group"></i> ${s.jumlah} Pasien
                </span>
            </td>
            <td><strong class="text-primary">Rp ${s.total.toLocaleString('id-ID')}</strong></td>
        </tr>
    `).join('');

    // Update KPI Card — Total Pendapatan & Jumlah Pasien
    const elPendapatan = document.getElementById('stat-pendapatan');
    const elPasien     = document.getElementById('stat-pasien');
    if (elPendapatan) elPendapatan.innerText = `Rp ${totalPendapatan.toLocaleString('id-ID')}`;
    if (elPasien)     elPasien.innerText     = tb_pasien_masuk.length;
}

// ============================================================
//  RENDER PASIEN MASUK — Tabel Data Pasien Aktif
//  Representasi visual terstandarisasi
// ============================================================
function renderPasienMasuk() {
    const body = document.getElementById('body-pasien-masuk');
    if (!body) return;

    body.innerHTML = tb_pasien_masuk.map(p => {
        const badgeClass = p.status === 'BPJS' ? 'badge-bpjs' : 'badge-umum';
        const tglFormatted = new Date(p.tgl_masuk).toLocaleDateString('id-ID', {
            day: '2-digit', month: 'short', year: 'numeric'
        });
        return `
            <tr>
                <td><strong class="font-mono">${p.reg}</strong></td>
                <td><strong>${p.nama}</strong></td>
                <td>${p.umur} Th / ${p.sex}</td>
                <td>${p.diagnosa}</td>
                <td><i class="fa-regular fa-clock text-muted"></i> ${tglFormatted}</td>
                <td><span class="badge ${badgeClass}">${p.status}</span></td>
            </tr>
        `;
    }).join('');
}

// ============================================================
//  RENDER PASIEN KELUAR — Tabel Transaksi Keluar
// ============================================================
function renderPasienKeluar() {
    const body = document.getElementById('body-pasien-keluar');
    if (!body) return;

    body.innerHTML = tb_pasien_keluar.map(p => {
        const tglFormatted = new Date(p.tgl_keluar).toLocaleDateString('id-ID', {
            day: '2-digit', month: 'short', year: 'numeric'
        });
        return `
            <tr>
                <td><strong class="font-mono">${p.kode}</strong></td>
                <td><span class="text-muted font-mono">${p.reg}</span></td>
                <td><i class="fa-regular fa-calendar-check text-muted"></i> ${tglFormatted}</td>
                <td><span class="badge badge-hari"><i class="fa-solid fa-moon"></i> ${p.lama} Hari</span></td>
                <td><span class="badge badge-kode">${p.kd_pel}</span></td>
                <td><strong class="text-primary">Rp ${p.total.toLocaleString('id-ID')}</strong></td>
            </tr>
        `;
    }).join('');
}

// ============================================================
//  RENDER LAYANAN — Tabel Master Biaya Pelayanan
// ============================================================
function renderLayanan() {
    const body = document.getElementById('body-layanan');
    if (!body) return;

    body.innerHTML = tb_biaya_pelayanan.map(l => `
        <tr>
            <td><strong class="font-mono">${l.kd}</strong></td>
            <td><strong>${l.nama}</strong></td>
            <td><strong class="text-primary">Rp ${l.biaya.toLocaleString('id-ID')}</strong></td>
            <td><span class="text-muted">${l.ket}</span></td>
        </tr>
    `).join('');
}

// ============================================================
//  RENDER LAPORAN DETAIL
//  JOIN Query Lengkap Multitabel
//  Simulasi SQL: INNER JOIN Relasional (Source 11)
// ============================================================
function renderLaporanDetail() {
    const body = document.getElementById('body-laporan-lengkap');
    if (!body) return;

    const joinedData = tb_pasien_keluar.map(pk => {
        const pm = tb_pasien_masuk.find(p  => p.reg === pk.reg);
        const bp = tb_biaya_pelayanan.find(b => b.kd  === pk.kd_pel);
        const op = tb_operator.find(o        => o.id  === pk.id_op);

        // Penanganan kondisi aman jika ada data yang kosong (Null-Safety)
        const namaPasien    = pm ? pm.nama      : 'Tidak Diketahui';
        const diagnosa      = pm ? pm.diagnosa  : 'N/A';
        const tglMasuk      = pm ? new Date(pm.tgl_masuk).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A';
        const tglKeluar     = new Date(pk.tgl_keluar).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
        const namaLayanan   = bp ? bp.nama      : 'N/A';
        const namaOperator  = op ? op.nama      : 'Sistem';

        return `
            <tr>
                <td><strong>${namaPasien}</strong></td>
                <td>${diagnosa}</td>
                <td>${tglMasuk}</td>
                <td>${tglKeluar}</td>
                <td><span class="badge badge-hari">${pk.lama} Hari</span></td>
                <td>${namaLayanan}</td>
                <td><strong class="text-primary">Rp ${pk.total.toLocaleString('id-ID')}</strong></td>
                <td><i class="fa-solid fa-user-shield text-muted"></i> ${namaOperator}</td>
            </tr>
        `;
    }).join('');

    body.innerHTML = joinedData;
}

// ============================================================
//  FORM REGISTRASI — Event Listener & Validasi Interaktif
// ============================================================
function initFormEvent() {
    const form = document.getElementById('form-registrasi-pasien');
    if (!form) return;

    // Validasi real-time per field saat blur
    ['reg-nama', 'reg-sex', 'reg-umur', 'reg-diagnosa', 'reg-tgl', 'reg-status'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('blur', () => validateField(id));
            el.addEventListener('input', () => {
                if (el.classList.contains('error')) validateField(id);
            });
        }
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        // Validasi semua field sebelum submit
        const fieldsValid = [
            validateField('reg-nama'),
            validateField('reg-sex'),
            validateField('reg-umur'),
            validateField('reg-diagnosa'),
            validateField('reg-tgl'),
            validateField('reg-status')
        ];

        if (fieldsValid.includes(false)) {
            showToast('Periksa kembali data formulir yang belum lengkap.', 'error');
            return;
        }

        // Mengambil nilai dari kontrol input
        const nama     = document.getElementById('reg-nama').value.trim();
        const sex      = document.getElementById('reg-sex').value;
        const umur     = parseInt(document.getElementById('reg-umur').value);
        const tgl_masuk = document.getElementById('reg-tgl').value;
        const diagnosa = document.getElementById('reg-diagnosa').value.trim();
        const status   = document.getElementById('reg-status').value;
        const id_op    = parseInt(document.getElementById('reg-operator').value);
        const penjamin = status === 'BPJS' ? 'BPJS Kesehatan' : 'Pribadi';

        // Mengenerasi nomor registrasi baru secara sekuensial
        const nextRegNum = tb_pasien_masuk.length + 1;
        const reg = `REG2024${String(nextRegNum).padStart(3, '0')}`;

        // Memasukkan data baru ke tabel simulasi pasien masuk
        tb_pasien_masuk.push({ reg, nama, sex, umur, tgl_masuk, diagnosa, status, penjamin, id_op });

        // Rendering ulang seluruh komponen dinamis
        renderDashboard();
        renderPasienMasuk();
        renderLaporanDetail();
        updateKPIStrip();

        // Reset formulir dan tampilkan notifikasi sukses
        form.reset();
        showToast(`Pasien ${nama} (${reg}) berhasil didaftarkan!`, 'success');
    });
}

/**
 * Validasi satu field dan tampilkan pesan error
 * @param {string} id - ID elemen input
 * @returns {boolean} - true jika valid
 */
function validateField(id) {
    const el = document.getElementById(id);
    const errEl = document.getElementById('err-' + id);
    if (!el) return true;

    let valid = true;

    if (id === 'reg-nama') {
        valid = el.value.trim().length >= 3;
    } else if (id === 'reg-umur') {
        const v = parseInt(el.value);
        valid = !isNaN(v) && v >= 1 && v <= 120;
    } else if (id === 'reg-diagnosa') {
        valid = el.value.trim().length >= 3;
    } else {
        valid = el.value.trim() !== '';
    }

    if (!valid) {
        el.classList.add('error');
        if (errEl) errEl.classList.add('visible');
    } else {
        el.classList.remove('error');
        if (errEl) errEl.classList.remove('visible');
    }

    return valid;
}

// ============================================================
//  FITUR PENCARIAN GLOBAL — Cari di Semua Tabel Aktif
// ============================================================
function initSearchEvent() {
    const searchInput = document.getElementById('global-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', function () {
        const query = this.value.toLowerCase().trim();
        const activeView = document.querySelector('.view.active');
        if (!activeView) return;

        const rows = activeView.querySelectorAll('.data-table tbody tr');
        rows.forEach(row => {
            const rowText = row.textContent.toLowerCase();
            row.style.display = rowText.includes(query) ? '' : 'none';
        });
    });
}

// ============================================================
//  SIDEBAR TOGGLE — Mobile & Desktop
// ============================================================
function initSidebarToggle() {
    const mobileBtn     = document.getElementById('mobile-menu-btn');
    const overlay       = document.getElementById('sidebar-overlay');
    const sidebar       = document.getElementById('sidebar');

    if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
            overlay.classList.toggle('active');
        });
    }

    if (overlay) {
        overlay.addEventListener('click', () => closeMobileSidebar());
    }
}

function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
}

// ============================================================
//  TOAST NOTIFIKASI — Sistem Notifikasi Non-blocking
// ============================================================
/**
 * Tampilkan notifikasi toast
 * @param {string} message - Pesan yang ditampilkan
 * @param {'success'|'error'} type - Tipe notifikasi
 */
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-xmark';
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <i class="fa-solid ${icon} toast-icon"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    // Auto remove setelah 3.5 detik
    setTimeout(() => {
        toast.classList.add('toast-out');
        setTimeout(() => toast.remove(), 350);
    }, 3500);
}

// ============================================================
//  ENTRY POINT — Menjalankan aplikasi setelah DOM siap
// ============================================================
document.addEventListener('DOMContentLoaded', initApp);
