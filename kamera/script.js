let currentUser = JSON.parse(localStorage.getItem('currentUser'));

if (!currentUser) {
  window.location.href = '../login/index.html';
}

if (currentUser.role === 'Viewer') {
  alert('Akses ditolak. Halaman pemindai AI hanya untuk Editor atau Super Admin.');
  window.location.href = '../dashboard/index.html';
}

document.getElementById('user-name-display').textContent = currentUser.nama;
document.getElementById('user-role-display').textContent = currentUser.role;
document.getElementById('user-avatar-initial').textContent = currentUser.nama.charAt(0).toUpperCase();

function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); }
function logout() { localStorage.removeItem('currentUser'); window.location.href = '../login/index.html'; }

setInterval(() => {
  document.getElementById('live-time').textContent = new Date().toLocaleTimeString('id-ID');
}, 1000);

let videoStream = null;

async function startCamera() {
  try {
    videoStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    const video = document.getElementById('video-preview');
    video.srcObject = videoStream;
    document.getElementById('no-camera').style.display = 'none';
    document.getElementById('btn-camera-start').style.display = 'none';
    document.getElementById('btn-camera-stop').style.display = '';
    document.getElementById('btn-snap').style.display = '';
  } catch {
    showToast('Kamera tidak dapat diakses');
  }
}

function stopCamera() {
  if (videoStream) {
    videoStream.getTracks().forEach(t => t.stop());
    videoStream = null;
  }
  document.getElementById('video-preview').srcObject = null;
  document.getElementById('no-camera').style.display = 'flex';
  document.getElementById('btn-camera-start').style.display = '';
  document.getElementById('btn-camera-stop').style.display = 'none';
  document.getElementById('btn-snap').style.display = 'none';
}

function snapPhoto() {
  const video = document.getElementById('video-preview');
  const canvas = document.getElementById('canvas-snap');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  const dataUrl = canvas.toDataURL('image/jpeg');
  showScanPreview(dataUrl);
  runAIAnalysis();
}

function analyzeUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    showScanPreview(ev.target.result);
    runAIAnalysis();
  };
  reader.readAsDataURL(file);
}

function showScanPreview(src) {
  const el = document.getElementById('scan-preview');
  el.innerHTML = `<img src="${src}" style="width:100%; height:100%; object-fit:cover;">`;
}

const aiSpecies = [
  { nama: 'Mahoni', ilmiah: 'Swietenia mahagoni', kondisi: 'Sehat', umur: '8–12 tahun', daun: 85, warna: 78, batang: 91, hama: 12, catatan: 'Pohon dalam kondisi prima. Tajuk lebat, batang lurus tanpa indikasi penyakit. Risiko hama rendah.' },
  { nama: 'Trembesi', ilmiah: 'Samanea saman', kondisi: 'Sehat', umur: '12–18 tahun', daun: 92, warna: 88, batang: 95, hama: 8, catatan: 'Specimen trembesi berusia matang, sangat sehat. Daun lebat dan berwarna hijau cerah.' },
  { nama: 'Jacaranda', ilmiah: 'Jacaranda mimosifolia', kondisi: 'Sehat', umur: '5–8 tahun', daun: 79, warna: 82, batang: 88, hama: 15, catatan: 'Jacaranda muda dengan kondisi baik. Terdapat sedikit tanda hama daun, perlu pemantauan.' },
  { nama: 'Kenari', ilmiah: 'Canarium vulgare', kondisi: 'Sakit', umur: '10–15 tahun', daun: 55, warna: 48, batang: 70, hama: 62, catatan: 'Terdeteksi infestasi hama ulat daun. Disarankan tindakan penyemprotan pestisida organik segera.' },
  { nama: 'Sengon Laut', ilmiah: 'Paraserianthes falcataria', kondisi: 'Kritis', umur: '6–10 tahun', daun: 30, warna: 25, batang: 45, hama: 85, catatan: 'Kondisi kritis! Serangan jamur dan hama tinggi. Perlu penanganan tim lapangan segera.' }
];

let aiAnalysisTimeout;

function runAIAnalysis() {
  document.getElementById('ai-loading').style.display = 'flex';
  document.getElementById('scan-result').style.display = 'none';

  clearTimeout(aiAnalysisTimeout);
  aiAnalysisTimeout = setTimeout(() => {
    const r = aiSpecies[Math.floor(Math.random() * aiSpecies.length)];
    document.getElementById('ai-loading').style.display = 'none';

    document.getElementById('ai-nama').textContent = r.nama;
    document.getElementById('ai-ilmiah').textContent = r.ilmiah;
    document.getElementById('ai-kondisi').textContent = r.kondisi;
    
    const condEl = document.getElementById('ai-kondisi');
    condEl.style.color = r.kondisi === 'Sehat' ? '#15803d' : r.kondisi === 'Sakit' ? '#92400e' : '#991b1b';
    
    document.getElementById('ai-umur').textContent = r.umur;
    document.getElementById('ai-confidence').textContent = `Akurasi ${Math.floor(Math.random() * 8) + 88}%`;
    
    const badgeEl = document.getElementById('ai-confidence');
    badgeEl.className = 'badge';
    badgeEl.classList.add(r.kondisi === 'Sehat' ? 'badge-sehat' : r.kondisi === 'Sakit' ? 'badge-sakit' : 'badge-kritis');

    document.getElementById('ai-catatan').textContent = r.catatan;

    const vals = [r.daun, r.warna, r.batang, r.hama];
    ['bar1', 'bar2', 'bar3', 'bar4'].forEach((id, i) => {
      const colors = [
        vals[0] > 70 ? '#22c55e' : vals[0] > 40 ? '#f59e0b' : '#ef4444',
        vals[1] > 70 ? '#22c55e' : vals[1] > 40 ? '#f59e0b' : '#ef4444',
        vals[2] > 70 ? '#22c55e' : vals[2] > 40 ? '#f59e0b' : '#ef4444',
        vals[3] < 30 ? '#22c55e' : vals[3] < 60 ? '#f59e0b' : '#ef4444'
      ];
      document.getElementById(id).style.width = vals[i] + '%';
      document.getElementById(id).style.background = colors[i];
      document.getElementById(id + '-val').textContent = vals[i] + '%';
    });

    document.getElementById('scan-result').style.display = 'block';
  }, 2200);
}

function saveToInventaris() {
  const nama = document.getElementById('ai-nama').textContent;
  const ilmiah = document.getElementById('ai-ilmiah').textContent;
  const kondisi = document.getElementById('ai-kondisi').textContent;

  let inventarisData = JSON.parse(localStorage.getItem('inventarisData')) || [];
  
  inventarisData.push({
    id: Date.now(),
    nama: nama,
    ilmiah: ilmiah,
    kec: 'Klojen',
    jumlah: 1,
    kondisi: kondisi,
    tipe: 'Asli Daerah',
    tgl: new Date().toISOString().split('T')[0]
  });

  localStorage.setItem('inventarisData', JSON.stringify(inventarisData));
  showToast('Data pohon hasil scan AI disimpan ke inventaris!');
  
  setTimeout(() => {
    window.location.href = '../inventaris/index.html';
  }, 1000);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.style.opacity = '1';
  t.style.transform = 'translateY(0)';
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateY(20px)';
  }, 3000);
}