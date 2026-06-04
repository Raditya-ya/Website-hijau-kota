// 1. Cek apakah user sudah login sebelumnya
if (localStorage.getItem('currentUser')) {
  window.location.href = '../dashboard/index.html';
}

// 2. Inisialisasi Data Default (Jika localStorage kosong)
function initDefaultUsers() {
  let users = JSON.parse(localStorage.getItem('users'));
  if (!users || users.length === 0) {
    const defaultUsers = [
      { nama: 'Admin Utama', email: 'admin@hijaukota.id', pass: '123', role: 'Super Admin' },
      { nama: 'Editor Lapangan', email: 'editor@hijaukota.id', pass: '123', role: 'Editor' },
      { nama: 'Viewer Warga', email: 'viewer@hijaukota.id', pass: '123', role: 'Viewer' }
    ];
    localStorage.setItem('users', JSON.stringify(defaultUsers));
  }
}

// Jalankan inisialisasi
initDefaultUsers();

// 3. Logika Proses Login
function login() {
  const emailInput = document.getElementById('login-email').value.trim();
  const passInput = document.getElementById('login-password').value;
  
  if (!emailInput || !passInput) {
    alert('Harap isi email dan password terlebih dahulu!');
    return;
  }

  // Ambil data users dari localStorage
  const users = JSON.parse(localStorage.getItem('users')) || [];

  // Cari user yang cocok
  const user = users.find(u => u.email === emailInput && u.pass === passInput);
  
  if (user) {
    // Simpan sesi user ke localStorage
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    // Redirect ke halaman dashboard utama
    window.location.href = '../dashboard/index.html';
  } else {
    alert('Email atau password salah. \nPetunjuk: Gunakan admin@hijaukota.id / 123');
  }
}

// Opsional: Tekan "Enter" untuk login
document.getElementById('login-password').addEventListener('keypress', function(e) {
  if (e.key === 'Enter') {
    login();
  }
});