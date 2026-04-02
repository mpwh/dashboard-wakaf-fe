# FE Tasklist Alignment dengan Dokumentasi Backend

## Tujuan
Dokumen ini memecah gap antara dokumentasi backend dan implementasi frontend menjadi task yang siap masuk backlog FE, plus audit detail field dan relasi.

## Ruang Lingkup Sumber
- Dokumentasi penggunaan: ../../dashboard-wakaf-be/documentation/wakaf-penggunaan/README.md
- Dokumentasi produktif: ../../dashboard-wakaf-be/documentation/wakaf-produktif/README.md
- Menu FE aktif: ../app/components/layout/Sidebar.vue

## Snapshot Audit
- Tanggal audit: 2026-04-02
- Status umum: mayoritas modul inti sudah tersedia di FE, tetapi masih ada gap pada subset field WaqfAsset dan beberapa relasi domain produktif.

## Ringkasan Status Cepat
1. Sudah match: menu master asset, menu profit allocation, CRUD category/type/item, movable detail, immovable detail, land certificate, CRUD profit allocation.
2. Partial: WaqfAsset field lengkap (20 field dokumen belum semua muncul di form utama), BenefitDistribution relation (allocation_rule dan waqf_asset), ProductiveBusiness sections lanjutan (capital sources/attachments), AuditLog object_id.
3. Belum ada implementasi UI eksplisit: Asset shigats, Asset managements, Asset inspection logs, Asset media, Asset documents (sebagai section manajemen WaqfAsset).

## Audit Detail Field dan Relasi

### A. Master Data Aset (dokumen penggunaan)

#### A1. Asset Category
- Dokumen field: name, description.
- FE status: MATCH.
- Bukti implementasi:
  - Create/Edit field name + description.
  - List, detail, search, pagination, CRUD.

#### A2. Asset Type
- Dokumen field: category, name, description; section Asset Items.
- FE status: MATCH.
- Bukti implementasi:
  - Create/Edit category + name + description.
  - Detail menampilkan relasi Asset Item terkait.

#### A3. Asset Item
- Dokumen field: asset type, name, description.
- FE status: MATCH.
- Bukti implementasi:
  - Create/Edit asset_type + name + description.
  - List mendukung filter category + type.

### B. WaqfAsset Usage (dokumen penggunaan)

#### B1. WaqfAsset Form Utama (20 field)
- FE status: PARTIAL.
- Sudah ada di FE:
  - code, name, asset item, status, duration type, waqf type, appraised value, location, legal status, description.
- Belum terlihat di form utama FE:
  - unit count, unit measure, usage category, management status, asset condition status, maintenance status, last inspected at, barcode code, inventory code, is complete.

#### B2. Relasi stakeholder WaqfAsset
- Dokumen: donors, managers, beneficiaries.
- FE status: PARTIAL.
- Catatan:
  - Struktur data relasi tersedia pada model/composable.
  - UI manajemen relasi donor/manager/beneficiary pada page detail WaqfAsset belum eksplisit sebagai form/section operasional.

#### B3. Section dokumen/monitoring WaqfAsset
- Dokumen: Asset shigats, Asset managements, Asset inspection logs, Asset media, Asset documents.
- FE status: MISSING (UI eksplisit).
- Catatan:
  - Type data shigats/inspection_logs tersedia di composable aset.
  - Belum ada section CRUD/management yang jelas pada detail WaqfAsset.

#### B4. Movable Asset Detail
- Dokumen field: waqf asset, waqf date, plate number, color, asset custodian, asset custodian name, asset custodian contact.
- FE status: PARTIAL-MATCH.
- Catatan:
  - Waqf date, plate number, color, custodian name, custodian contact sudah ada.
  - Field relasi terpisah asset custodian (entity/ref) tidak tampak sebagai input dedicated.

#### B5. Immovable Asset Detail
- Dokumen field: waqf asset, immovable asset code, land location detail, ownership status, zoning info, usage description, has building, boundary notes, asset custodian, asset custodian name, asset custodian contact, notes.
- FE status: PARTIAL-MATCH.
- Catatan:
  - Mayoritas field sudah ada.
  - Field relasi terpisah asset custodian (entity/ref) tidak tampak sebagai input dedicated.
  - Building area details belum terlihat sebagai section khusus.

#### B6. Land Certificate
- Dokumen field: immovable asset, certificate number, waqf date, land area, land area unit, dimensions, aiw number, notes.
- FE status: MATCH.
- Catatan:
  - Section list + tambah/edit/hapus sertifikat sudah tersedia di detail Mauquf (immovable).

### C. Wakaf Produktif

#### C1. Productive Business (form utama)
- Dokumen field utama: name, business type, status, start date, end date, capital value, description.
- FE status: MATCH untuk field utama.

#### C2. Productive Business sections lanjutan
- Dokumen section: business assets, capital sources, allocation rules, financial reports, distribution batches, attachments.
- FE status: PARTIAL.
- Catatan:
  - Detail FE sudah menampilkan assets, allocation rules, financial reports, distribution batches (read/list).
  - Capital sources dan attachments belum tampak sebagai section operasional yang lengkap.

#### C3. Profit Allocation Decision
- Dokumen field: financial report, net profit amount, allocated to reserve, allocated to distribution, decision reason, approved by, approved at.
- FE status: PARTIAL-MATCH.
- Catatan:
  - Semua field utama sudah ada kecuali approved_by belum tampil sebagai input selector yang jelas.

#### C4. Benefit Distribution
- Dokumen field: distribution batch, allocation rule, mauquf alaih, waqf asset, productive business, financial report, source type, status, distributed on, amount, notes.
- FE status: PARTIAL.
- Catatan:
  - Sudah ada: distribution batch, mauquf alaih, productive business, financial report, source type, status, distributed_on, amount, notes.
  - Belum ada input eksplisit: allocation rule, waqf asset.

#### C5. Productive Fund Ledger
- Dokumen field: productive business, fund type, entry type, amount, entry date, reference type, reference id, notes.
- FE status: MATCH.

#### C6. Productive Audit Log
- Dokumen field: productive business, actor, action, object type, object id, description, logged at.
- FE status: PARTIAL-MATCH.
- Catatan:
  - object_id belum ditampilkan eksplisit di detail.
  - Log bersifat read-only dan sudah selaras secara konsep.

## Prioritas Backlog Tersisa

### EPIC R1 - Penyempurnaan WaqfAsset (P1)

#### FE-R1-1 - Lengkapi 20 field WaqfAsset di form FE
- Prioritas: P1
- Referensi dokumen: ../../dashboard-wakaf-be/documentation/wakaf-penggunaan/panduan-admin-waqf-asset.md
- Scope:
  - Tambahkan field yang belum ada pada create/edit WaqfAsset: unit_count, unit_measure, usage_category, management_status, asset_condition_status, maintenance_status, last_inspected_at, barcode_code, inventory_code, is_complete.
- Acceptance criteria:
  - Seluruh 20 field form utama di dokumen dapat diinput/diupdate dari FE.

#### FE-R1-2 - UI relasi stakeholder pada WaqfAsset
- Prioritas: P1
- Referensi dokumen: ../../dashboard-wakaf-be/documentation/wakaf-penggunaan/panduan-admin-waqf-asset.md
- Scope:
  - Tambah section operasional donor/manager/beneficiary pada detail WaqfAsset.
- Acceptance criteria:
  - User dapat menambah/mengubah/menghapus relasi stakeholder aset dari FE.

#### FE-R1-3 - UI dokumen/monitoring aset
- Prioritas: P1
- Referensi dokumen: ../../dashboard-wakaf-be/documentation/wakaf-penggunaan/panduan-admin-waqf-asset.md
- Scope:
  - Tambah section CRUD untuk shigats, inspection logs, media, documents, management logs.
- Acceptance criteria:
  - Tiap section bisa list + create minimal.

### EPIC R2 - Penyempurnaan Detail Usage (P2)

#### FE-R2-1 - Normalisasi relasi asset custodian
- Prioritas: P1
- Referensi dokumen:
  - ../../dashboard-wakaf-be/documentation/wakaf-penggunaan/panduan-admin-movable-asset-detail.md
  - ../../dashboard-wakaf-be/documentation/wakaf-penggunaan/panduan-admin-immovable-asset-detail.md
- Scope:
  - Tambahkan input relasi custodian entity (jika model backend mendukung FK/ref), bukan hanya nama/kontak bebas.
- Acceptance criteria:
  - Field custodian selaras dengan definisi dokumen dan konsisten di movable+immovable.

#### FE-R2-2 - Tambahkan Building Area Details
- Prioritas: P1
- Referensi dokumen: ../../dashboard-wakaf-be/documentation/wakaf-penggunaan/panduan-admin-immovable-asset-detail.md
- Scope:
  - Tambah sub-section building area detail (list + create minimal).
- Acceptance criteria:
  - Data bangunan pada aset tidak bergerak dapat dikelola dari FE.

### EPIC R3 - Penyempurnaan Wakaf Produktif (P1)

#### FE-R3-1 - Lengkapi Benefit Distribution relation
- Prioritas: P1
- Referensi dokumen: ../../dashboard-wakaf-be/documentation/wakaf-produktif/panduan-admin-benefit-distribution.md
- Scope:
  - Tambah input allocation_rule dan waqf_asset pada create/edit benefit distribution.
- Acceptance criteria:
  - Seluruh field pada dokumen benefit distribution tersedia di FE.

#### FE-R3-2 - Productive Business sections lanjutan
- Prioritas: P1
- Referensi dokumen: ../../dashboard-wakaf-be/documentation/wakaf-produktif/panduan-admin-productive-business.md
- Scope:
  - Tambah section capital sources dan attachments pada halaman detail/edit productive business.
- Acceptance criteria:
  - Section lanjutan productive business selaras dengan dokumen admin.

#### FE-R3-3 - Field approved_by pada Profit Allocation
- Prioritas: P2
- Referensi dokumen: ../../dashboard-wakaf-be/documentation/wakaf-produktif/panduan-admin-profit-allocation-decision.md
- Scope:
  - Tambah input approved_by (user selector) di create/edit.
- Acceptance criteria:
  - approved_by dapat diatur dari FE dan tampil di detail.

#### FE-R3-4 - Tampilkan object_id di Audit Log detail
- Prioritas: P2
- Referensi dokumen: ../../dashboard-wakaf-be/documentation/wakaf-produktif/panduan-admin-productive-audit-log.md
- Scope:
  - Tambah field object_id di UI detail log audit.
- Acceptance criteria:
  - Seluruh field dokumen audit log tampil di detail FE.

## Saran Breakdown Sprint Tersisa
1. Sprint 1: FE-R1-1, FE-R3-1, FE-R3-2.
2. Sprint 2: FE-R1-2, FE-R1-3, FE-R2-2.
3. Sprint 3: FE-R2-1, FE-R3-3, FE-R3-4.

## Definisi Selesai (DoD) Umum
1. Semua page memiliki state loading, empty, error.
2. Form memiliki validasi minimal field wajib.
3. Role-based visibility terpasang di route dan menu.
4. Unit test/composable test untuk alur fetch + CRUD minimal happy path.
5. Dokumentasi FE diperbarui jika ada route/menu baru.
