# Backend Developer Test - Login & Management Access

Aplikasi ini dikembangkan menggunakan **Node.js**, **TypeScript**, dan **PostgreSQL**, berfokus pada fitur **Login**, **Management Access** (RBAC), dan **Management Menu** dengan struktur menu hierarki (multiple level tanpa batas).

---

## 📋 Fitur Utama

### 1. Autentikasi Karyawan
- Login menggunakan **Username** dan **Password**.
- Password diamankan menggunakan **bcrypt**.
- Token autentikasi berbasis **JWT**.

### 2. Role Selection (Jabatan Ganda)
- Karyawan dengan jabatan ganda akan login dan menerima token sementara.
- Karyawan kemudian dapat memilih **Role Aktif** (misal: "Admin" atau "User").
- Sistem otomatis memilih role jika user hanya memiliki satu role.
- Token akses akhir (JWT) berisi informasi role yang sedang aktif.

### 3. Management Menu (Unlimited Hierarchy)
- Implementasi struktur menu bertingkat (recursive).
- Menu dapat memiliki sub-menu (anak) hingga kedalaman tak terbatas.
- Contoh: Menu 1 -> Menu 1.2 -> Menu 1.2.2 -> dst.

### 4. Role-Based Access Control (RBAC)
- Pengaturan hak akses menu berdasarkan role.
- Role "Admin" memiliki akses penuh ke manajemen sistem (User, Role, Menu).
- Middleware keamanan `allowRoles(['Admin'])` untuk membatasi akses endpoint.

---

## 🛠 Teknologi

- **Bahasa**: Node.js dengan TypeScript
- **Database**: PostgreSQL
- **ORM**: Sequelize v6
- **Auth**: JSON Web Tokens (JWT)
- **Security**: bcryptjs, cors
- **Validation**: Zod

---

## 🏗 Instalasi & Menjalankan

Ikuti langkah-langkah berikut untuk menjalankan proyek di komputer lokal Anda:

### 1. Prasyarat
- Pastikan **Node.js** terinstal.
- Pastikan **PostgreSQL** berjalan.

### 2. Clone Repository
```bash
git clone https://github.com/Akmalfauzi/express-rbac-api.git
cd express-rbac-api
```

### 3. Instalasi Dependensi
```bash
npm install
```

### 4. Konfigurasi Lingkungan (.env)
Buat file `.env` di root folder dan sesuaikan dengan database Anda:
```env
PORT=3000
DB_HOST=localhost
DB_USER=postgres
DB_PASS=passworddatabase
DB_NAME=backend_test_db
DB_PORT=5432
JWT_SECRET=rahasia_super_aman
```

### 5. Setup Database & Seeding
Jalankan perintah ini untuk mereset database dan mengisi data awal (sesuai instruksi soal):
```bash
npm run seed
```
**PENTING**: Perintah ini akan menghapus (drop) tabel lama dan membuatnya ulang.

### 6. Menjalankan Server
Mode Development (auto-reload):
```bash
npm run dev
```
Mode Production (build):
```bash
npm run build
npm start
```
Server akan berjalan di `http://localhost:3000`.

---

## 📚 Dokumentasi API

### 📖 Dokumentasi Interaktif (Swagger UI)
Aplikasi ini dilengkapi dengan **Swagger UI** untuk memudahkan uji coba endpoint secara langsung.
Akses melalui browser di:
`http://localhost:3000/api-docs`

### 📋 Daftar Endpoint Dasar
Berikut adalah daftar ringkas endpoint utama yang tersedia:

### Auth
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| **POST** | `/api/auth/login` | Login user, return token & roles |
| **POST** | `/api/auth/select-role` | Pilih role aktif, return token spesifik |

### Menus (Management Menu)
| Method | Endpoint | Deskripsi | Akses |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/menus` | Ambil struktur menu bertingkat sesuai role | Authenticated |
| **GET** | `/api/menus/:id` | Detail menu | Authenticated |
| **POST** | `/api/menus` | Buat menu baru | Admin |
| **PUT** | `/api/menus/:id` | Update menu | Admin |
| **DELETE** | `/api/menus/:id` | Hapus menu | Admin |

### Users (Management User)
| Method | Endpoint | Deskripsi | Akses |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/users` | List semua user | Admin |
| **GET** | `/api/users/:id` | Detail user | Admin |
| **POST** | `/api/users` | Buat user baru | Admin |
| **PUT** | `/api/users/:id` | Update user | Admin |
| **DELETE** | `/api/users/:id` | Hapus user | Admin |

### Roles (Management Role)
| Method | Endpoint | Deskripsi | Akses |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/roles` | List semua role | Admin |
| **GET** | `/api/roles/:id` | Detail role | Admin |
| **POST** | `/api/roles` | Buat role baru | Admin |
| **PUT** | `/api/roles/:id` | Update role | Admin |
| **DELETE** | `/api/roles/:id` | Hapus role (Validasi: tidak ada user terkait) | Admin |

---

Berikut adalah struktur tabel utama dalam database:

**Tabel Utama:**
1.  **users**: (`id`, `username`, `name`, `password`, `email`, `created_at`, `updated_at`)
2.  **roles**: (`id`, `name`, `code`, `created_at`, `updated_at`)
3.  **menus**: (`id`, `name`, `url`, `parent_id`, `created_at`, `updated_at`)
4.  **user_roles**: Junction table (User <-> Role)
5.  **role_menus**: Junction table (Role <-> Menu)

---

## 🧪 Data Uji Coba (Bawaan Seed)

Setelah menjalankan `npm run seed`, Anda dapat login menggunakan akun berikut:

| Peran | Username | Password | Keterangan |
| :--- | :--- | :--- | :--- |
| **Admnistrator** | `admin` | `password123` | Akses penuh, punya role 'Admin' & 'User' |
| **User Biasa** | `user1` | `password123` | Akses standar, role 'User' |

Struktur menu yang dihasilkan sesuai dengan instruksi soal (Menu 1, Menu 2.2.2.1, dll).

---

## 📱 Wireframe / Mockup

Desain antarmuka (UI/UX) aplikasi ini dapat dilihat pada tautan berikut:

[Lihat Wireframe di Google Drive](https://drive.google.com/file/d/18b9N4_X3qD70I_6L2RyEfvc3qHgP2Z2I/view?usp=sharing)
