// 1. Verifikasi Autentikasi dan Role
let currentUser = JSON.parse(localStorage.getItem('currentUser'));

// Jika belum login, lempar ke halaman login
if (!currentUser) {
  window.location.href = '../login/index.html';
}

// Jika bukan Super Admin, tolak akses dan kembalikan ke dashboard
if (currentUser.role !== 'Super Admin') {
  alert('Akses ditolak. Halaman ini hanya untuk Super Admin.');
  window.location.href = '../dashboard/index.html';
}

document.getElementById('user-name-display').textContent = currentUser.nama;

// 2. Render Tabel Pengguna
function renderUsers() {
  let users = JSON.parse(localStorage.getItem('users')) || [];
  const tb = document.getElementById('user-tbody');
  
  tb.innerHTML = users.map(u => {
    // Menentukan class CSS untuk badge role
    let roleClass = 'role-viewer';
    if (u.role === 'Super Admin') roleClass = 'role-super-admin';
    if (u.role === 'Editor') roleClass = 'role-editor';

    return `
      <tr>
        <td><strong>${u.nama}</strong></td>
        <td>${u.email}</td>
        <td><span class="role-badge ${roleClass}">${u.role}</span></td>
        <td>
          <button class="btn btn-danger" onclick="deleteUser('${u.email}')">
            <i class="fas fa-trash"></i> Hapus
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

// 3. Fungsi Tambah Pengguna
function openModal() {
  document.getElementById('modal-user').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-user').classList.remove('open');
  // Bersihkan inputan setelah modal ditutup
  document.getElementById('usr-nama').value = '';
  document.getElementById('usr-email').value = '';
  document.getElementById('usr-pass').value = '';
  document.getElementById('usr-role').value = 'Viewer';
}

function saveUser() {
  const nama = document.getElementById('usr-nama').value;
  const email = document.getElementById('usr-email').value;
  const pass = document.getElementById('usr-pass').value;
  const role = document.getElementById('usr-role').value;

  if (!nama || !email || !pass) {
    alert('Harap lengkapi semua kolom!');
    return;
  }

  let users = JSON.parse(localStorage.getItem('users')) || [];
  
  // Cek apakah email sudah terdaftar
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    alert('Email sudah digunakan oleh pengguna lain!');
    return;
  }

  users.push({ nama, email, pass, role });
  localStorage.setItem('users', JSON.stringify(users));
  
  closeModal();
  renderUsers();
}

// 4. Fungsi Hapus Pengguna
function deleteUser(email) {
  // Cegah Super Admin menghapus akunnya sendiri
  if (email === currentUser.email) {
    alert('Anda tidak bisa menghapus akun Anda sendiri yang sedang aktif.');
    return;
  }

  const konfirmasi = confirm(`Apakah Anda yakin ingin menghapus akun dengan email: ${email}?`);
  
  if (konfirmasi) {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    users = users.filter(u => u.email !== email);
    localStorage.setItem('users', JSON.stringify(users));
    renderUsers();
  }
}

// 5. Logout
function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = '../login/index.html';
}

// Jalankan render tabel saat halaman pertama kali dimuat
renderUsers();