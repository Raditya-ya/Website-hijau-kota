let currentUser = JSON.parse(localStorage.getItem('currentUser'));

if (!currentUser) {
  window.location.href = '../login/index.html';
}

document.getElementById('user-name-display').textContent = currentUser.nama;
document.getElementById('user-role-display').textContent = currentUser.role;
document.getElementById('user-avatar-initial').textContent = currentUser.nama.charAt(0).toUpperCase();

let laporanData = JSON.parse(localStorage.getItem('laporanData')) || [
  { id: 'RPT-041', judul: 'Pohon Trembesi nyaris tumbang', pelapor: 'Budi S.', lokasi: 'Jl. Ijen No. 12', kec: 'Klojen', tgl: '30 menit lalu', status: 'Pending' },
  { id: 'RPT-040', judul: 'Penebangan liar area hutan kota', pelapor: 'Siti N.', lokasi: 'Kec. Lowokwaru', kec: 'Lowokwaru', tgl: '2 jam lalu', status: 'In Progress' },
  { id: 'RPT-039', judul: 'Tanaman hama di area taman', pelapor: 'Dewi K.', lokasi: 'Alun-alun Kota', kec: 'Klojen', tgl: 'Kemarin', status: 'Resolved' }
];

let selectedReportId = null;

function applyRBAC() {
  const adminEls = document.querySelectorAll('.auth-admin');
  const editorEls = document.querySelectorAll('.auth-editor');
  
  adminEls.forEach(el => el.style.display = 'none');
  editorEls.forEach(el => el.style.display = 'none');
  
  if (currentUser.role === 'Super Admin') {
    adminEls.forEach(el => el.style.display = '');
    editorEls.forEach(el => el.style.display = '');
  } else if (currentUser.role === 'Editor') {
    editorEls.forEach(el => el.style.display = '');
  } else {
    document.getElementById('viewer-msg').style.display = 'block';
  }
}

function renderLaporan(dataToRender = laporanData) {
  const tb = document.getElementById('laporan-tbody');
  
  if (dataToRender.length === 0) {
    tb.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--gray-400);">Tidak ada laporan ditemukan</td></tr>`;
    return;
  }

  tb.innerHTML = dataToRender.map(r => {
    let statusClass = 'badge-pending';
    if (r.status === 'In Progress') statusClass = 'badge-in-progress';
    if (r.status === 'Resolved') statusClass = 'badge-resolved';

    return `
      <tr>
        <td><span style="font-family:var(--mono); font-size:11px;">${r.id}</span></td>
        <td><strong>${r.judul}</strong></td>
        <td>${r.pelapor}</td>
        <td>${r.lokasi}</td>
        <td>${r.tgl}</td>
        <td><span class="badge ${statusClass}">${r.status}</span></td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="viewDetail('${r.id}')"><i class="fas fa-eye"></i> Detail</button>
        </td>
      </tr>
    `;
  }).join('');
}

function filterLaporan() {
  const q = document.getElementById('lap-search').value.toLowerCase();
  const status = document.getElementById('lap-filter-status').value;
  const kec = document.getElementById('lap-filter-kec').value;

  const filtered = laporanData.filter(r => {
    const matchQ = !q || r.judul.toLowerCase().includes(q) || r.lokasi.toLowerCase().includes(q);
    const matchStatus = !status || r.status === status;
    const matchKec = !kec || r.kec === kec;
    return matchQ && matchStatus && matchKec;
  });

  renderLaporan(filtered);
}

function viewDetail(id) {
  const report = laporanData.find(r => r.id === id);
  if (!report) return;

  selectedReportId = id;
  document.getElementById('detail-id').textContent = `Detail Laporan — ${report.id}`;
  document.getElementById('detail-judul').textContent = report.judul;
  document.getElementById('detail-lokasi').textContent = `📍 Lokasi: ${report.lokasi} (Kec. ${report.kec})`;
  document.getElementById('detail-pelapor-sub').textContent = `Dikirim oleh: ${report.pelapor} · Waktu: ${report.tgl}`;

  const container = document.getElementById('detail-laporan-container');
  container.style.display = 'block';
  container.scrollIntoView({ behavior: 'smooth' });
}

function closeDetail() {
  document.getElementById('detail-laporan-container').style.display = 'none';
  selectedReportId = null;
}

function dispatchTask() {
  if (!selectedReportId) return;

  const report = laporanData.find(r => r.id === selectedReportId);
  if (report) {
    if (report.status === 'Pending') {
      report.status = 'In Progress';
    } else if (report.status === 'In Progress') {
      report.status = 'Resolved';
    }
    
    localStorage.setItem('laporanData', JSON.stringify(laporanData));
    renderLaporan();
    closeDetail();
    showToast('Surat tugas dikirim! Status aduan diperbarui.');
  }
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function saveLaporan() {
  const judul = document.getElementById('add-lap-judul').value.trim();
  const lokasi = document.getElementById('add-lap-lokasi').value.trim();
  const kec = document.getElementById('add-lap-kec').value;

  if (!judul || !lokasi) {
    alert('Harap lengkapi semua kolom form!');
    return;
  }

  const newReport = {
    id: 'RPT-' + Math.floor(100 + Math.random() * 900),
    judul: judul,
    pelapor: currentUser.nama,
    lokasi: lokasi,
    kec: kec,
    tgl: 'Baru saja',
    status: 'Pending'
  };

  laporanData.unshift(newReport);
  localStorage.setItem('laporanData', JSON.stringify(laporanData));
  
  document.getElementById('add-lap-judul').value = '';
  document.getElementById('add-lap-lokasi').value = '';
  
  closeModal('modal-laporan');
  renderLaporan();
  showToast('Laporan aduan berhasil ditambahkan ke antrean.');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.style.opacity = '1';
  t.style.transform = 'translateY(0)';
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(20px)'; }, 3000);
}

function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); }
function logout() { localStorage.removeItem('currentUser'); window.location.href = '../login/index.html'; }

setInterval(() => {
  document.getElementById('live-time').textContent = new Date().toLocaleTimeString('id-ID');
}, 1000);

applyRBAC();
renderLaporan();