let currentUser = JSON.parse(localStorage.getItem('currentUser'));

if (!currentUser) {
  window.location.href = '../login/index.html';
}

document.getElementById('user-name-display').textContent = currentUser.nama;
document.getElementById('user-role-display').textContent = currentUser.role;
document.getElementById('user-avatar-initial').textContent = currentUser.nama.charAt(0).toUpperCase();

let inventarisData = JSON.parse(localStorage.getItem('inventarisData')) || [
  { id: 1, nama: 'Mahoni', ilmiah: 'Swietenia mahagoni', kec: 'Klojen', jumlah: 482, kondisi: 'Sehat', tipe: 'Asli Daerah', tgl: '2024-11-15' },
  { id: 2, nama: 'Trembesi', ilmiah: 'Samanea saman', kec: 'Lowokwaru', jumlah: 315, kondisi: 'Sehat', tipe: 'Asli Daerah', tgl: '2024-11-10' },
  { id: 3, nama: 'Kenari', ilmiah: 'Canarium vulgare', kec: 'Blimbing', jumlah: 228, kondisi: 'Sakit', tipe: 'Asli Daerah', tgl: '2024-10-22' },
  { id: 4, nama: 'Sengon Laut', ilmiah: 'Paraserianthes falcataria', kec: 'Sukun', jumlah: 421, kondisi: 'Kritis', tipe: 'Asli Daerah', tgl: '2024-11-12' },
  { id: 5, nama: 'Akasia Mangium', ilmiah: 'Acacia mangium', kec: 'Blimbing', jumlah: 133, kondisi: 'Sehat', tipe: 'Invasif', tgl: '2024-09-18' }
];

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

function renderInventaris(dataToRender = inventarisData) {
  const tb = document.getElementById('inv-tbody');
  
  if (dataToRender.length === 0) {
    tb.innerHTML = `<tr><td colspan="9" style="text-align:center; color:var(--gray-400);">Data tidak ditemukan</td></tr>`;
    return;
  }

  tb.innerHTML = dataToRender.map(r => `
    <tr>
      <td><span style="font-family:var(--mono); font-size:11px;">${String(r.id).padStart(3, '0')}</span></td>
      <td><strong>${r.nama}</strong></td>
      <td><em style="font-size:12px; color:var(--gray-500);">${r.ilmiah}</em></td>
      <td>${r.kec}</td>
      <td><span style="font-family:var(--mono);">${Number(r.jumlah).toLocaleString()}</span></td>
      <td><span class="badge badge-${r.kondisi.toLowerCase()}">${r.kondisi}</span></td>
      <td><span class="badge badge-${r.tipe === 'Invasif' ? 'invasif' : 'asli'}">${r.tipe}</span></td>
      <td style="font-size:12px; color:var(--gray-500);">${r.tgl}</td>
      <td class="auth-editor">
        <button class="btn btn-sm btn-danger" onclick="deleteFlora(${r.id})"><i class="fas fa-trash"></i> Hapus</button>
      </td>
    </tr>
  `).join('');
  
  applyRBAC();
}

function filterInventaris() {
  const q = document.getElementById('inv-search').value.toLowerCase();
  const status = document.getElementById('inv-filter-status').value;
  const type = document.getElementById('inv-filter-type').value;

  const filtered = inventarisData.filter(r => {
    const matchQ = !q || r.nama.toLowerCase().includes(q) || r.ilmiah.toLowerCase().includes(q);
    const matchStatus = !status || r.kondisi === status;
    const matchType = !type || r.tipe === type;
    return matchQ && matchStatus && matchType;
  });

  renderInventaris(filtered);
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
// Melakukan reset field formulir saat modal ditutup
function closeModal(id) { 
  document.getElementById(id).classList.remove('open'); 
  document.getElementById('flora-nama').value = '';
  document.getElementById('flora-ilmiah').value = '';
  document.getElementById('flora-jumlah').value = '';
}

function saveFlora() {
  const nama = document.getElementById('flora-nama').value.trim();
  const ilmiah = document.getElementById('flora-ilmiah').value.trim();
  const jumlah = document.getElementById('flora-jumlah').value;
  const kec = document.getElementById('flora-kec').value;
  const kondisi = document.getElementById('flora-kondisi').value;
  const tipe = document.getElementById('flora-tipe').value;

  if (!nama || !jumlah) {
    alert('Nama pohon dan jumlah kuantitas wajib diisi!');
    return;
  }

  const newFlora = {
    id: Date.now(),
    nama: nama,
    ilmiah: ilmiah || '-',
    kec: kec,
    jumlah: parseInt(jumlah) || 0,
    kondisi: kondisi,
    tipe: tipe,
    tgl: new Date().toISOString().split('T')[0]
  };

  inventarisData.push(newFlora);
  localStorage.setItem('inventarisData', JSON.stringify(inventarisData));
  
  closeModal('modal-flora');
  renderInventaris();
  showToast('Spesies baru berhasil ditambahkan ke katalog.');
}

function deleteFlora(id) {
  const konfirmasi = confirm('Apakah Anda yakin ingin menghapus data spesies flora ini?');
  if (konfirmasi) {
    inventarisData = inventarisData.filter(r => r.id !== id);
    localStorage.setItem('inventarisData', JSON.stringify(inventarisData));
    renderInventaris();
    showToast('Data pohon berhasil dihapus dari sistem.');
  }
}

function exportCSV() {
  const headers = [['ID', 'Nama Umum', 'Nama Ilmiah', 'Kecamatan', 'Jumlah', 'Kondisi', 'Tipe', 'Tanggal Update']];
  inventarisData.forEach(r => headers.push([r.id, r.nama, r.ilmiah, r.kec, r.jumlah, r.kondisi, r.tipe, r.tgl]));
  
  const csvContent = headers.map(row => row.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = 'inventaris-flora-malang.csv';
  a.click();
  showToast('File format .CSV berhasil diunduh.');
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

localStorage.setItem('inventarisData', JSON.stringify(inventarisData));
renderInventaris();