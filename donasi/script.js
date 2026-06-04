let currentUser = JSON.parse(localStorage.getItem('currentUser'));

if (!currentUser) {
  window.location.href = '../login/index.html';
}

document.getElementById('user-name-display').textContent = currentUser.nama;
document.getElementById('user-role-display').textContent = currentUser.role;
document.getElementById('user-avatar-initial').textContent = currentUser.nama.charAt(0).toUpperCase();

let donasiMasuk = JSON.parse(localStorage.getItem('donasiMasuk')) || [
  { nama: 'Yayasan Hijau Nusantara', jumlah: 10000000, metode: 'Transfer Bank', tgl: '2024-11-01', pesan: 'Untuk penanaman pohon trembesi' },
  { nama: 'PT Ecoindo Malang', jumlah: 7500000, metode: 'Transfer Bank', tgl: '2024-10-15', pesan: '' },
  { nama: 'Anonim', jumlah: 500000, metode: 'QRIS', tgl: '2024-10-10', pesan: 'Semoga bermanfaat' },
  { nama: 'Komunitas Peduli Alam', jumlah: 3250000, metode: 'QRIS', tgl: '2024-09-28', pesan: 'Untuk RTH Malang' }
];

let donasiKeluar = JSON.parse(localStorage.getItem('donasiKeluar')) || [
  { desk: 'Pengadaan bibit mahoni 200 pohon', jumlah: 4000000, kat: 'Penanaman', tgl: '2024-11-05' },
  { desk: 'Upah tim pemangkasan Oktober', jumlah: 6500000, kat: 'Pemangkasan', tgl: '2024-10-31' },
  { desk: 'Pestisida organik untuk hama', jumlah: 1200000, kat: 'Hama', tgl: '2024-10-20' },
  { desk: 'Survey pemetaan GIS Kecamatan Sukun', jumlah: 2500000, kat: 'Administrasi', tgl: '2024-10-10' }
];

let chartTrendInstance = null;
let chartAlokasiInstance = null;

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
  }
}

function calculateFinance() {
  let totalIn = donasiMasuk.reduce((sum, item) => sum + parseInt(item.jumlah), 0);
  let totalOut = donasiKeluar.reduce((sum, item) => sum + parseInt(item.jumlah), 0);
  let balance = totalIn - totalOut;

  document.getElementById('total-masuk').textContent = 'Rp ' + totalIn.toLocaleString('id-ID');
  document.getElementById('total-keluar').textContent = 'Rp ' + totalOut.toLocaleString('id-ID');
  document.getElementById('total-saldo').textContent = 'Rp ' + balance.toLocaleString('id-ID');
}

function renderTables() {
  document.getElementById('tbl-donasi-masuk').innerHTML = donasiMasuk.map(r => `
    <tr>
      <td><strong>${r.nama}</strong></td>
      <td style="color:var(--green-700); font-weight:600;">Rp ${parseInt(r.jumlah).toLocaleString('id-ID')}</td>
      <td>${r.metode}</td>
      <td>${r.tgl}</td>
      <td style="color:var(--gray-500); font-size:12px;">${r.pesan || '-'}</td>
    </tr>
  `).join('');

  document.getElementById('tbl-donasi-keluar').innerHTML = donasiKeluar.map(r => `
    <tr>
      <td><strong>${r.desk}</strong></td>
      <td style="color:var(--red-500); font-weight:600;">Rp ${parseInt(r.jumlah).toLocaleString('id-ID')}</td>
      <td><span style="font-size:11px; background:var(--gray-100); padding:3px 8px; border-radius:4px;">${r.kat}</span></td>
      <td>${r.tgl}</td>
    </tr>
  `).join('');
}

function initCharts() {
  if (chartTrendInstance) chartTrendInstance.destroy();
  if (chartAlokasiInstance) chartAlokasiInstance.destroy();

  const ctxTrend = document.getElementById('chart-donasi').getContext('2d');
  chartTrendInstance = new Chart(ctxTrend, {
    type: 'bar',
    data: {
      labels: ['Agu', 'Sep', 'Okt', 'Nov'],
      datasets: [
        { label: 'Masuk', data: [3250000, 0, 8000000, 10000000], backgroundColor: '#22c55e' },
        { label: 'Keluar', data: [2500000, 0, 7700000, 4000000], backgroundColor: '#ef4444' }
      ]
    },
    options: {
      responsive: true,
      scales: {
        y: { ticks: { callback: v => 'Rp ' + (v / 1000000).toFixed(1) + 'jt' } }
      }
    }
  });

  let katData = { Penanaman: 0, Pemangkasan: 0, Hama: 0, Administrasi: 0 };
  donasiKeluar.forEach(item => {
    if (katData[item.kat] !== undefined) katData[item.kat] += parseInt(item.jumlah);
  });

  const ctxAlokasi = document.getElementById('chart-alokasi').getContext('2d');
  chartAlokasiInstance = new Chart(ctxAlokasi, {
    type: 'doughnut',
    data: {
      labels: ['Penanaman', 'Pemangkasan', 'Hama', 'Administrasi'],
      datasets: [{
        data: [katData.Penanaman, katData.Pemangkasan, katData.Hama, katData.Administrasi],
        backgroundColor: ['#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } }
    }
  });
}

function switchTab(name, el) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('tab-' + name).classList.add('active');
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  if (id === 'modal-donasi-tambah') {
    document.getElementById('don-nama').value = '';
    document.getElementById('don-jumlah').value = '';
    document.getElementById('don-pesan').value = '';
  } else {
    document.getElementById('kel-desk').value = '';
    document.getElementById('kel-jml').value = '';
  }
}

function saveDonasi() {
  const nama = document.getElementById('don-nama').value.trim() || 'Anonim';
  const jumlah = document.getElementById('don-jumlah').value;
  const metode = document.getElementById('don-metode').value;
  const tgl = document.getElementById('don-tgl').value || new Date().toISOString().split('T')[0];
  const pesan = document.getElementById('don-pesan').value.trim();

  if (!jumlah) { alert('Nominal donasi harus diisi!'); return; }

  donasiMasuk.unshift({ nama, jumlah: parseInt(jumlah), metode, tgl, pesan });
  localStorage.setItem('donasiMasuk', JSON.stringify(donasiMasuk));

  closeModal('modal-donasi-tambah');
  refreshAll();
  showToast('Record donasi berhasil disimpan.');
}

function savePengeluaran() {
  const desk = document.getElementById('kel-desk').value.trim();
  const jumlah = document.getElementById('kel-jml').value;
  const kat = document.getElementById('kel-kat').value;
  const tgl = document.getElementById('kel-tgl').value || new Date().toISOString().split('T')[0];

  if (!desk || !jumlah) { alert('Deskripsi dan nominal pengeluaran wajib diisi!'); return; }

  donasiKeluar.unshift({ desk, jumlah: parseInt(jumlah), kat, tgl });
  localStorage.setItem('donasiKeluar', JSON.stringify(donasiKeluar));

  closeModal('modal-donasi-keluar');
  refreshAll();
  showToast('Log pengeluaran anggaran berhasil disimpan.');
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

function refreshAll() {
  calculateFinance();
  renderTables();
  initCharts();
}

localStorage.setItem('donasiMasuk', JSON.stringify(donasiMasuk));
localStorage.setItem('donasiKeluar', JSON.stringify(donasiKeluar));

applyRBAC();
refreshAll();