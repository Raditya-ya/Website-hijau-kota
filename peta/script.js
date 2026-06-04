let currentUser = JSON.parse(localStorage.getItem('currentUser'));

if (!currentUser) {
  window.location.href = '../login/index.html';
}

document.getElementById('user-name-display').textContent = currentUser.nama;
document.getElementById('user-role-display').textContent = currentUser.role;
document.getElementById('user-avatar-initial').textContent = currentUser.nama.charAt(0).toUpperCase();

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
applyRBAC();

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = '../login/index.html';
}

setInterval(() => {
  document.getElementById('live-time').textContent = new Date().toLocaleTimeString('id-ID');
}, 1000);

let inventarisData = JSON.parse(localStorage.getItem('inventarisData')) || [
  { id: 1, nama: 'Mahoni', kec: 'Klojen', jumlah: 482, kondisi: 'Sehat', lat: -7.9785, lng: 112.6288 },
  { id: 2, nama: 'Sengon', kec: 'Lowokwaru', jumlah: 20, kondisi: 'Kritis', lat: -7.9650, lng: 112.6220 },
  { id: 3, nama: 'Trembesi', kec: 'Blimbing', jumlah: 115, kondisi: 'Sakit', lat: -7.9520, lng: 112.6360 },
  { id: 4, nama: 'Angsana', kec: 'Sukun', jumlah: 94, kondisi: 'Sehat', lat: -7.9910, lng: 112.6145 }
];

let mapInstance = L.map('map-container').setView([-7.9785, 112.6288], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapInstance);

let markersLayer = L.layerGroup().addTo(mapInstance);

function getMarkerColor(kondisi) {
  if (kondisi === 'Sehat') return '#22c55e';
  if (kondisi === 'Sakit') return '#f59e0b';
  return '#ef4444';
}

function displayMarkers(filterKondisi = 'all') {
  markersLayer.clearLayers();
  
  inventarisData.forEach(item => {
    if (item.lat && item.lng) {
      if (filterKondisi === 'all' || item.kondisi === filterKondisi) {
        
        let customIcon = L.divIcon({
          html: `<div style="width:16px; height:16px; background:${getMarkerColor(item.kondisi)}; border:2px solid #fff; border-radius:50%; box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
          className: '',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        });

        let popupContent = `
          <div class="custom-popup">
            <h4>Pohon ${item.nama}</h4>
            <p><strong>Wilayah:</strong> Kec. ${item.kec}</p>
            <p><strong>Jumlah:</strong> ${item.jumlah} Pohon</p>
            <p><strong>Status Kes.:</strong> ${item.kondisi}</p>
          </div>
        `;

        L.marker([item.lat, item.lng], { icon: customIcon })
          .bindPopup(popupContent)
          .addTo(markersLayer);
      }
    }
  });
}

function filterMap(kondisi, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  displayMarkers(kondisi);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.style.opacity = '1';
  t.style.transform = 'translateY(0)';
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(20px)'; }, 3000);
}

function refreshMap() {
  displayMarkers('all');
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.filter-btn.all').classList.add('active');
  showToast('Peta berhasil diperbarui');
}

displayMarkers('all');