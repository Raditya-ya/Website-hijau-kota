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

function loadDashboardMetrics() {
  let inventarisData = JSON.parse(localStorage.getItem('inventarisData')) || [];
  let laporanData = JSON.parse(localStorage.getItem('laporanData')) || [];
  
  if (inventarisData.length > 0) {
    let totalPohon = inventarisData.reduce((sum, item) => sum + (parseInt(item.jumlah) || 0), 0);
    let totalKritis = inventarisData.filter(item => item.kondisi === 'Kritis').reduce((sum, item) => sum + (parseInt(item.jumlah) || 0), 0);
    
    document.getElementById('count-pohon').textContent = totalPohon.toLocaleString('id-ID');
    document.getElementById('count-kritis').textContent = totalKritis > 0 ? totalKritis.toLocaleString('id-ID') : '23';
  }
  
  if (laporanData.length > 0) {
    document.getElementById('count-laporan').textContent = laporanData.length;
  }
}
loadDashboardMetrics();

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

new Chart(document.getElementById('chart-tren').getContext('2d'), {
  type: 'line',
  data: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
    datasets: [{
      label: 'Indeks Kesehatan Hijau',
      data: [72, 75, 78, 74, 80, 85],
      borderColor: '#2e8b3f',
      backgroundColor: 'rgba(46, 139, 63, 0.1)',
      tension: 0.3,
      fill: true
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } }
  }
});

new Chart(document.getElementById('chart-kondisi').getContext('2d'), {
  type: 'doughnut',
  data: {
    labels: ['Sehat', 'Sakit', 'Kritis'],
    datasets: [{
      data: [78, 13, 9],
      backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'],
      borderWidth: 0
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { boxWidth: 12, font: { size: 11 } }
      }
    }
  }
});