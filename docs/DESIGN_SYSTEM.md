# Dashboard Wakaf Design System

Dokumen ini menjadi panduan visual dan implementasi UI untuk Dashboard Wakaf agar konsisten lintas halaman, role, dan fitur.

## 1. Scope dan Tujuan

- Menjaga konsistensi tampilan antar halaman.
- Mempermudah pengembangan fitur baru tanpa mengulang keputusan desain.
- Menjaga kualitas UX: rapi, terbaca, cepat dipahami, dan tetap fleksibel untuk role-based UI.

## 2. Tech Stack UI

- Nuxt 4 + Vue 3
- Tailwind CSS
- shadcn-nuxt (base primitives)
- class-variance-authority (variant management)
- lucide-vue-next (icon set)

Sumber konfigurasi utama:
- [tailwind.config.ts](../tailwind.config.ts)
- [app/assets/css/tailwind.css](../app/assets/css/tailwind.css)
- [nuxt.config.ts](../nuxt.config.ts)

## 3. Brand Direction

### 3.1 Visual Character

- Bersih, modern, dan profesional.
- Nuansa utama: emerald (trust, growth, governance).
- Accent sekunder: amber untuk highlight/informational contrast.
- Surface dominan: putih dan slate terang dengan depth lembut (soft shadows + blur).

### 3.2 Typography

- Primary font family: Plus Jakarta Sans.
- Body default mengikuti token font sans di Tailwind.
- Heading menggunakan weight tinggi untuk hierarki kuat.

Implementasi:
- [tailwind.config.ts](../tailwind.config.ts)
- [app/assets/css/tailwind.css](../app/assets/css/tailwind.css)

## 4. Design Tokens

Semua warna bertumpu pada CSS variables agar mudah di-theme.

### 4.1 Core Color Tokens (Light)

- --background: 210 40% 98%
- --foreground: 222.2 84% 4.9%
- --card: 0 0% 100%
- --card-foreground: 222.2 84% 4.9%
- --primary: 161 94% 30%
- --primary-foreground: 210 40% 98%
- --secondary: 38 92% 44%
- --secondary-foreground: 222.2 47.4% 11.2%
- --muted: 210 40% 96.1%
- --muted-foreground: 215.4 16.3% 46.9%
- --accent: 161 94% 95%
- --accent-foreground: 161 94% 20%
- --destructive: 0 84.2% 60.2%
- --destructive-foreground: 210 40% 98%
- --border: 214.3 32.1% 91.4%
- --input: 214.3 32.1% 91.4%
- --ring: 161 94% 30%

### 4.2 Radius

- --radius: 0.75rem
- Tailwind mapping:
- rounded-lg = var(--radius)
- rounded-md = calc(var(--radius) - 2px)
- rounded-sm = calc(var(--radius) - 4px)

Catatan praktik: halaman memakai radius lebih besar (contoh rounded-2xl sampai rounded-3xl) untuk feel modern-soft, terutama di cards hero dan container utama.

### 4.3 Motion Tokens

- Transition umum: duration-200/300/500.
- Keyframes bawaan:
- accordion-down
- accordion-up

## 5. Layout System

### 5.1 App Shell

- Layout default: Sidebar + Top Navbar + Content container.
- Sidebar support:
- collapsed/expanded
- mobile drawer
- role-based visibility
- Main content max width: max-w-7xl.

Referensi:
- [app/layouts/default.vue](../app/layouts/default.vue)
- [app/components/layout/Sidebar.vue](../app/components/layout/Sidebar.vue)
- [app/components/layout/Navbar.vue](../app/components/layout/Navbar.vue)

### 5.2 Auth Layout

- Full-screen gradient background.
- Centered card container (max-w-5xl).

Referensi:
- [app/layouts/auth.vue](../app/layouts/auth.vue)
- [app/pages/login.vue](../app/pages/login.vue)

## 6. Component Standards

### 6.1 Button

Lokasi:
- [app/components/ui/button/Button.vue](../app/components/ui/button/Button.vue)

Variants:
- default
- destructive
- outline
- secondary
- ghost
- link

Sizes:
- default
- sm
- lg
- icon

Guideline:
- Gunakan component Button untuk semua aksi utama/sekunder.
- Hindari button plain manual kecuali kebutuhan khusus yang tidak tercakup variant.

### 6.2 Card

Lokasi:
- [app/components/ui/card/Card.vue](../app/components/ui/card/Card.vue)
- [app/components/ui/card/CardHeader.vue](../app/components/ui/card/CardHeader.vue)
- [app/components/ui/card/CardContent.vue](../app/components/ui/card/CardContent.vue)

Guideline:
- Gunakan Card sebagai surface utama untuk grouping informasi.
- Jaga pola struktur: Card > CardHeader > CardContent.

### 6.3 Input

Lokasi:
- [app/components/ui/input/Input.vue](../app/components/ui/input/Input.vue)

Guideline:
- Prioritaskan komponen Input untuk konsistensi focus ring, border, dan disabled style.
- Untuk field khusus yang butuh behavior native berbeda, style harus tetap mengikuti token input.

### 6.4 Badge

Lokasi:
- [app/components/ui/badge/Badge.vue](../app/components/ui/badge/Badge.vue)

Variants:
- default
- secondary
- destructive
- outline
- success
- warning

Guideline:
- Gunakan success/warning/destructive untuk status semantik.
- Jangan pakai warna custom langsung di halaman jika varian sudah tersedia.

### 6.5 Table

Lokasi:
- [app/components/ui/table/Table.vue](../app/components/ui/table/Table.vue)
- [app/components/ui/table/TableHeader.vue](../app/components/ui/table/TableHeader.vue)
- [app/components/ui/table/TableBody.vue](../app/components/ui/table/TableBody.vue)
- [app/components/ui/table/TableRow.vue](../app/components/ui/table/TableRow.vue)
- [app/components/ui/table/TableHead.vue](../app/components/ui/table/TableHead.vue)
- [app/components/ui/table/TableCell.vue](../app/components/ui/table/TableCell.vue)

Guideline:
- Gunakan stack komponen Table untuk data tabular.
- Hindari membuat tabel manual tanpa komponen dasar ini.

## 7. Navigation dan Role UX

Sidebar dan akses halaman berbasis role.

Role utama:
- super_admin
- admin
- nazhir
- wakif
- mauquf_alaih

Referensi:
- [app/lib/rbac.ts](../app/lib/rbac.ts)
- [app/components/layout/Sidebar.vue](../app/components/layout/Sidebar.vue)

Guideline:
- Menu visibility harus sinkron dengan definePageMeta allowedRoles.
- Untuk menu lama, gunakan properti isEnabled pada nav config.

## 8. Page Composition Patterns

### 8.1 Dashboard Landing

Pola:
- Hero summary
- Metrics cards
- Operational panels
- Activity timeline

Referensi:
- [app/pages/index.vue](../app/pages/index.vue)

### 8.2 Management List Page

Pola:
- Header + CTA
- Filter/search bar
- Data table/card list
- Empty state

Referensi:
- [app/pages/assets/index.vue](../app/pages/assets/index.vue)
- [app/pages/wakifs.vue](../app/pages/wakifs.vue)
- [app/pages/locations.vue](../app/pages/locations.vue)

### 8.3 Form Wizard

Pola:
- Stepper
- Live preview
- Structured sections
- Sticky action intent di bawah

Referensi:
- [app/pages/assets/create.vue](../app/pages/assets/create.vue)

### 8.4 Detail Page

Pola:
- Breadcrumb
- Primary identity block
- Main detail + side panels

Referensi:
- [app/pages/assets/[id].vue](../app/pages/assets/[id].vue)

## 9. Interaction Guidelines

- Gunakan transition class konsisten (duration-200/300/500).
- Beri hover state yang jelas untuk elemen klik.
- Gunakan focus ring berbasis token ring untuk accessibility.
- Hindari animasi berlebihan yang mengganggu scan informasi.

## 10. Accessibility Baseline

- Kontras warna mengikuti token semantik (foreground vs muted vs primary).
- Elemen interaktif wajib punya hover/focus state.
- Gunakan label pada form fields.
- Hindari informasi status hanya bergantung warna (kombinasi dengan text/icon).

## 11. Content Guidelines

- Gunakan bahasa Indonesia konsisten untuk label UI.
- Heading ringkas dan spesifik fungsi.
- Microcopy action gunakan kata kerja jelas: Tambah, Simpan, Hapus, Lihat.

## 12. Do and Don’t

Do:
- Pakai komponen UI shared terlebih dulu.
- Pakai token warna melalui class semantik (bg-primary, text-muted-foreground).
- Ikuti pola layout page yang sudah ada.

Don’t:
- Hardcode warna random per halaman.
- Membuat komponen baru tanpa kebutuhan reuse yang jelas.
- Menyisipkan style inline besar yang sulit dirawat.

## 13. Contribution Workflow

Saat menambah UI baru:

1. Tentukan pattern terdekat dari halaman existing.
2. Reuse komponen di app/components/ui.
3. Jika butuh varian baru, tambahkan lewat cva di komponen terkait.
4. Pastikan role access dan menu sinkron.
5. Verifikasi build frontend: npm run build.

## 14. Backlog Design System (Recommended)

- Buat halaman living styleguide internal (misal /design-system).
- Standardisasi elevation scale (shadow-xs/sm/md/lg) per jenis surface.
- Tambah token spacing semantic untuk section/page/container.
- Dokumentasikan icon sizing rules per context (16/20/24).
- Tambah guideline state loading, error, empty, success untuk semua page type.

## 15. ERD to UI Mapping (Detail)

Section ini menjelaskan bagaimana entitas di ERD diterjemahkan jadi layar, komponen, dan interaksi UI.

### 15.1 Tujuan Mapping

- Menjaga agar struktur data ERD langsung kebaca pada struktur layar.
- Menghindari mismatch antara istilah database dan istilah UI.
- Mempercepat handoff design ke implementasi.

### 15.2 Entitas Utama dan Screen Target

1. Organization
- Tujuan UI: master data organisasi wakaf.
- Screen: list + create modal + toggle active + delete.
- Referensi implementasi: [app/pages/super-admin.vue](../app/pages/super-admin.vue)

2. Branch
- Tujuan UI: unit turunan dari organization.
- Rule penting: pilih organization dulu baru branch.
- Screen: list + create modal + toggle active + delete.
- Referensi implementasi: [app/pages/super-admin.vue](../app/pages/super-admin.vue)

3. User
- Tujuan UI: identitas akun + status aktif.
- Screen: list + create modal + toggle active + delete.
- Referensi implementasi: [app/pages/super-admin.vue](../app/pages/super-admin.vue)

4. UserRoleAssignment (scoped access)
- Tujuan UI: relasi role ke scope.
- Scope supported: GLOBAL, ORGANIZATION, BRANCH.
- Rule penting:
- super_admin hanya valid pada GLOBAL.
- role non-super_admin tidak boleh GLOBAL.
- jika scope BRANCH, organization dipilih dulu.
- Screen: Edit Scoped Access modal.
- Referensi implementasi: [app/pages/super-admin.vue](../app/pages/super-admin.vue)

5. Asset/Mauquf
- Tujuan UI: inventaris aset wakaf + lifecycle.
- Screen saat ini: list, create wizard, detail.
- Referensi implementasi:
- [app/pages/assets/index.vue](../app/pages/assets/index.vue)
- [app/pages/assets/create.vue](../app/pages/assets/create.vue)
- [app/pages/assets/[id].vue](../app/pages/assets/[id].vue)

6. Wakif
- Tujuan UI: data pemberi wakaf.
- Screen saat ini: placeholder list (siap dikembangkan).
- Referensi implementasi: [app/pages/wakifs.vue](../app/pages/wakifs.vue)

7. Lokasi
- Tujuan UI: konteks lokasi operasional mauquf.
- Screen saat ini: placeholder list/map state.
- Referensi implementasi: [app/pages/locations.vue](../app/pages/locations.vue)

### 15.3 Relasi ERD yang Wajib Terlihat di UI

1. Organization -> Branch (one-to-many)
- Di UI, branch harus selalu ditampilkan bersama organisasi induknya.
- Pada form assignment scope BRANCH, organization wajib dipilih sebelum branch.

2. User -> UserRoleAssignment (one-to-many)
- Di UI user row wajib tampilkan daftar assignments, bukan hanya role tunggal.
- Edit access dilakukan sebagai replace set assignments agar state final jelas.

3. Role -> Menu/Route Access
- role aktif user menentukan menu yang terlihat.
- allowedRoles di page meta harus sinkron dengan mapping menu sidebar.

### 15.4 Template Halaman per Entitas

Untuk konsistensi, setiap entitas baru mengikuti pola berikut:

1. List Template
- Header: title + deskripsi + CTA utama.
- Filter/search bar.
- Body: table atau card list.
- Row actions: view/edit/toggle/delete.
- Empty state yang jelas.

2. Create/Update Template
- Form fields dikelompokkan per section.
- Validasi ditampilkan dekat field atau summary di atas tombol submit.
- Tombol primer: Simpan.
- Tombol sekunder: Batal.

3. Detail Template
- Identity block di atas.
- Metadata ringkas + status badge.
- Panel relasi penting di sisi kanan atau section terpisah.

### 15.5 Naming Convention (ERD <-> UI)

- organization -> Organization
- branch -> Branch
- user -> User
- role assignment -> Scoped Access
- asset/mauquf -> Mauquf
- wakif -> Wakif
- mauquf_alaih -> Mauquf alaih

Gunakan istilah ini konsisten di label, tabel, tombol, dan title halaman.

### 15.6 Status dan Badge Convention

Gunakan Badge variants yang sudah ada:

- success: state aktif/berfungsi.
- warning: state butuh perhatian (misal dirawat).
- destructive: state error/rusak/nonaktif kritikal.
- secondary/outline: state netral.

Referensi komponen: [app/components/ui/badge/Badge.vue](../app/components/ui/badge/Badge.vue)

### 15.7 Role Matrix Ringkas

1. super_admin
- akses penuh super-admin panel + semua menu role.

2. admin
- akses operasional admin + menu role terkait.

3. nazhir
- akses operasional lapangan (assets/locations/wakif sesuai policy aktif).

4. wakif
- akses monitoring terbatas.

5. mauquf_alaih
- akses informasi manfaat terbatas.

Sumber referensi policy:
- [app/lib/rbac.ts](../app/lib/rbac.ts)
- [app/components/layout/Sidebar.vue](../app/components/layout/Sidebar.vue)

### 15.8 Checklist Saat Tambah Entitas ERD Baru

1. Definisikan istilah UI untuk entitas.
2. Tentukan screen: list/create/detail/edit.
3. Tentukan relasi yang harus terlihat di UI.
4. Tentukan allowedRoles.
5. Tentukan status badge mapping.
6. Tambahkan contoh dummy data representatif.
7. Update dokumentasi section ini.
