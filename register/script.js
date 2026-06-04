if (localStorage.getItem('currentUser')) {
  window.location.href = '../dashboard/index.html';
}

function register() {
  const namaInput = document.getElementById('reg-nama').value.trim();
  const emailInput = document.getElementById('reg-email').value.trim();
  const passInput = document.getElementById('reg-password').value;
  const roleInput = document.getElementById('reg-role').value;

  if (!namaInput || !emailInput || !passInput) {
    alert('Harap lengkapi semua kolom pendaftaran terlebih dahulu!');
    return;
  }

  let users = JSON.parse(localStorage.getItem('users')) || [
    { nama: 'Admin Utama', email: 'admin@hijaukota.id', pass: '123', role: 'Super Admin' },
    { nama: 'Editor Lapangan', email: 'editor@hijaukota.id', pass: '123', role: 'Editor' },
    { nama: 'Viewer Warga', email: 'viewer@hijaukota.id', pass: '123', role: 'Viewer' }
  ];

  const userExists = users.some(u => u.email === emailInput);
  if (userExists) {
    alert('Email tersebut sudah terdaftar! Silakan gunakan email lain.');
    return;
  }

  users.push({
    nama: namaInput,
    email: emailInput,
    pass: passInput,
    role: roleInput
  });

  localStorage.setItem('users', JSON.stringify(users));
  alert('Pendaftaran berhasil! Akun Anda telah disimpan. Silakan masuk.');
  window.location.href = '../login/index.html';
}