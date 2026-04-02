<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ChevronLeft, Pencil, Package, Hash, MapPin, AlignLeft, BarChart3, Clock, Lock, Save, Plus, Trash2 } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { MANAGEMENT_ROLES } from '~/lib/rbac'

import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import Input from '~/components/ui/input/Input.vue'
import Table from '~/components/ui/table/Table.vue'
import TableHeader from '~/components/ui/table/TableHeader.vue'
import TableBody from '~/components/ui/table/TableBody.vue'
import TableRow from '~/components/ui/table/TableRow.vue'
import TableHead from '~/components/ui/table/TableHead.vue'
import TableCell from '~/components/ui/table/TableCell.vue'

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES,
})

const route = useRoute()
const router = useRouter()
const { getMauquf, updateMauquf, errorMessage, isLoading } = useMauqufs()
const { assetItems, loadAssetItems } = useReferenceData()

const mauqufId = route.query.id as string
const data = ref<any>(null)
const isSavingMain = ref(false)
const isSavingMovable = ref(false)
const isSavingImmovable = ref(false)
const isSavingCertificates = ref(false)
const isEditingMain = ref(false)
const isEditingMovable = ref(false)
const isEditingImmovable = ref(false)
const showCertificateForm = ref(false)
const editingCertificateId = ref<number | null>(null)

const mainForm = ref({
    code: '',
    name: '',
    asset_item_id: '',
    asset_kind: 'general' as 'general' | 'movable' | 'immovable',
    status: 'draft',
    unit_count: 1,
    unit_measure: '',
    duration_type: 'perpetual',
    waqf_type: 'usage',
    usage_category: '',
    management_status: '',
    asset_condition_status: 'unknown',
    maintenance_status: 'unknown',
    appraised_value: '',
    barcode_code: '',
    inventory_code: '',
    is_complete: false,
    location: '',
    legal_status: '',
    description: '',
})

const movableForm = ref({
    waqf_date: '',
    plate_number: '',
    color: '',
    asset_custodian_name: '',
    asset_custodian_contact: '',
})

const immovableForm = ref({
    immovable_asset_code: '',
    land_location_detail: '',
    ownership_status: '',
    zoning_info: '',
    usage_description: '',
    has_building: false,
    boundary_notes: '',
    asset_custodian_name: '',
    asset_custodian_contact: '',
    notes: '',
})

const certificateForm = ref({
    certificate_number: '',
    waqf_date: '',
    land_area: '',
    land_area_unit: 'm2',
    dimensions: '',
    aiw_number: '',
    notes: '',
})

const isMovableAsset = computed(() => data.value?.asset_kind === 'movable')
const isImmovableAsset = computed(() => data.value?.asset_kind === 'immovable')
const landCertificates = computed(() => data.value?.immovable_detail?.land_certificates || [])

const loadDetail = async () => {
    if (!mauqufId) return
    data.value = await getMauquf(Number(mauqufId))
        hydrateForms()
}

onMounted(async () => {
    await Promise.all([loadAssetItems(), loadDetail()])
})

const hydrateForms = () => {
    mainForm.value = {
        code: data.value?.code || '',
        name: data.value?.name || '',
        asset_item_id: String(data.value?.asset_item_id || data.value?.asset_item?.id || ''),
        asset_kind: data.value?.asset_kind || 'general',
        status: data.value?.status || 'draft',
        unit_count: Number(data.value?.unit_count || 1),
        unit_measure: data.value?.unit_measure || '',
        duration_type: data.value?.duration_type || 'perpetual',
        waqf_type: data.value?.waqf_type || 'usage',
        usage_category: data.value?.usage_category || '',
        management_status: data.value?.management_status || '',
        asset_condition_status: data.value?.asset_condition_status || 'unknown',
        maintenance_status: data.value?.maintenance_status || 'unknown',
        appraised_value: data.value?.appraised_value || '',
        barcode_code: data.value?.barcode_code || '',
        inventory_code: data.value?.inventory_code || '',
        is_complete: Boolean(data.value?.is_complete),
        location: data.value?.location || '',
        legal_status: data.value?.legal_status || '',
        description: data.value?.description || '',
    }

    const movable = data.value?.movable_detail
    movableForm.value = {
        waqf_date: movable?.waqf_date || '',
        plate_number: movable?.plate_number || '',
        color: movable?.color || '',
        asset_custodian_name: movable?.asset_custodian_name || '',
        asset_custodian_contact: movable?.asset_custodian_contact || '',
    }

    const immovable = data.value?.immovable_detail
    immovableForm.value = {
        immovable_asset_code: immovable?.immovable_asset_code || '',
        land_location_detail: immovable?.land_location_detail || '',
        ownership_status: immovable?.ownership_status || '',
        zoning_info: immovable?.zoning_info || '',
        usage_description: immovable?.usage_description || '',
        has_building: Boolean(immovable?.has_building),
        boundary_notes: immovable?.boundary_notes || '',
        asset_custodian_name: immovable?.asset_custodian_name || '',
        asset_custodian_contact: immovable?.asset_custodian_contact || '',
        notes: immovable?.notes || '',
    }
}

const normalizeText = (value: string) => value.trim() || null
const normalizeDate = (value: string) => value || null

const saveMainProfile = async () => {
    if (!mauqufId) return
    isSavingMain.value = true

    const success = await updateMauquf(Number(mauqufId), {
        code: mainForm.value.code.trim(),
        name: mainForm.value.name.trim(),
        asset_item_id: Number(mainForm.value.asset_item_id),
        asset_kind: mainForm.value.asset_kind,
        status: mainForm.value.status,
        unit_count: Number(mainForm.value.unit_count || 1),
        unit_measure: normalizeText(mainForm.value.unit_measure),
        duration_type: mainForm.value.duration_type,
        waqf_type: mainForm.value.waqf_type,
        usage_category: normalizeText(mainForm.value.usage_category),
        management_status: normalizeText(mainForm.value.management_status),
        asset_condition_status: mainForm.value.asset_condition_status,
        maintenance_status: mainForm.value.maintenance_status,
        appraised_value: mainForm.value.appraised_value ? Number(mainForm.value.appraised_value) : null,
        barcode_code: normalizeText(mainForm.value.barcode_code),
        inventory_code: normalizeText(mainForm.value.inventory_code),
        is_complete: mainForm.value.is_complete,
        location: normalizeText(mainForm.value.location),
        legal_status: normalizeText(mainForm.value.legal_status),
        description: normalizeText(mainForm.value.description),
    })

    isSavingMain.value = false
    if (success) {
        isEditingMain.value = false
        await loadDetail()
    }
}

const saveMovableDetail = async () => {
    if (!mauqufId) return
    isSavingMovable.value = true

    const success = await updateMauquf(Number(mauqufId), {
        movable_detail: {
            waqf_date: normalizeDate(movableForm.value.waqf_date),
            plate_number: normalizeText(movableForm.value.plate_number),
            color: normalizeText(movableForm.value.color),
            asset_custodian_name: normalizeText(movableForm.value.asset_custodian_name),
            asset_custodian_contact: normalizeText(movableForm.value.asset_custodian_contact),
        },
    })

    isSavingMovable.value = false
    if (success) {
        isEditingMovable.value = false
        await loadDetail()
    }
}

const saveImmovableDetail = async () => {
    if (!mauqufId) return
    isSavingImmovable.value = true

    const success = await updateMauquf(Number(mauqufId), {
        immovable_detail: {
            immovable_asset_code: normalizeText(immovableForm.value.immovable_asset_code),
            land_location_detail: normalizeText(immovableForm.value.land_location_detail),
            ownership_status: normalizeText(immovableForm.value.ownership_status),
            zoning_info: normalizeText(immovableForm.value.zoning_info),
            usage_description: normalizeText(immovableForm.value.usage_description),
            has_building: immovableForm.value.has_building,
            boundary_notes: normalizeText(immovableForm.value.boundary_notes),
            asset_custodian_name: normalizeText(immovableForm.value.asset_custodian_name),
            asset_custodian_contact: normalizeText(immovableForm.value.asset_custodian_contact),
            notes: normalizeText(immovableForm.value.notes),
        },
    })

    isSavingImmovable.value = false
    if (success) {
        isEditingImmovable.value = false
        await loadDetail()
    }
}

const resetCertificateForm = () => {
    editingCertificateId.value = null
    showCertificateForm.value = false
    certificateForm.value = {
        certificate_number: '',
        waqf_date: '',
        land_area: '',
        land_area_unit: 'm2',
        dimensions: '',
        aiw_number: '',
        notes: '',
    }
}

const openCreateCertificate = () => {
    resetCertificateForm()
    showCertificateForm.value = true
}

const openEditCertificate = (cert: any) => {
    editingCertificateId.value = cert.id
    showCertificateForm.value = true
    certificateForm.value = {
        certificate_number: cert.certificate_number || '',
        waqf_date: cert.waqf_date || '',
        land_area: cert.land_area ? String(cert.land_area) : '',
        land_area_unit: cert.land_area_unit || 'm2',
        dimensions: cert.dimensions || '',
        aiw_number: cert.aiw_number || '',
        notes: cert.notes || '',
    }
}

const buildCertificatePayload = () => {
    const prepared = landCertificates.value.map((cert: any) => ({
        id: cert.id,
        certificate_number: cert.certificate_number,
        waqf_date: cert.waqf_date,
        land_area: cert.land_area ? Number(cert.land_area) : null,
        land_area_unit: cert.land_area_unit || '',
        dimensions: cert.dimensions || null,
        aiw_number: cert.aiw_number || null,
        notes: cert.notes || null,
    }))

    const draft = {
        id: editingCertificateId.value || undefined,
        certificate_number: certificateForm.value.certificate_number.trim(),
        waqf_date: normalizeDate(certificateForm.value.waqf_date),
        land_area: certificateForm.value.land_area ? Number(certificateForm.value.land_area) : null,
        land_area_unit: certificateForm.value.land_area_unit.trim(),
        dimensions: normalizeText(certificateForm.value.dimensions),
        aiw_number: normalizeText(certificateForm.value.aiw_number),
        notes: normalizeText(certificateForm.value.notes),
    }

    if (editingCertificateId.value) {
        return prepared.map((item: any) => (item.id === editingCertificateId.value ? draft : item))
    }

    return [...prepared, draft]
}

const saveCertificate = async () => {
    if (!mauqufId) return
    if (!certificateForm.value.certificate_number.trim()) return

    isSavingCertificates.value = true
    const success = await updateMauquf(Number(mauqufId), {
        immovable_detail: {
            immovable_asset_code: normalizeText(immovableForm.value.immovable_asset_code),
            land_location_detail: normalizeText(immovableForm.value.land_location_detail),
            ownership_status: normalizeText(immovableForm.value.ownership_status),
            zoning_info: normalizeText(immovableForm.value.zoning_info),
            usage_description: normalizeText(immovableForm.value.usage_description),
            has_building: immovableForm.value.has_building,
            boundary_notes: normalizeText(immovableForm.value.boundary_notes),
            asset_custodian_name: normalizeText(immovableForm.value.asset_custodian_name),
            asset_custodian_contact: normalizeText(immovableForm.value.asset_custodian_contact),
            notes: normalizeText(immovableForm.value.notes),
        },
        land_certificates: buildCertificatePayload(),
    })
    isSavingCertificates.value = false

    if (success) {
        resetCertificateForm()
        await loadDetail()
    }
}

const removeCertificate = async (certificateId: number) => {
    if (!mauqufId) return
    if (!confirm('Yakin ingin menghapus sertifikat ini?')) return

    isSavingCertificates.value = true
    const remaining = landCertificates.value
        .filter((cert: any) => cert.id !== certificateId)
        .map((cert: any) => ({
            id: cert.id,
            certificate_number: cert.certificate_number,
            waqf_date: cert.waqf_date,
            land_area: cert.land_area ? Number(cert.land_area) : null,
            land_area_unit: cert.land_area_unit || '',
            dimensions: cert.dimensions || null,
            aiw_number: cert.aiw_number || null,
            notes: cert.notes || null,
        }))

    const success = await updateMauquf(Number(mauqufId), {
        immovable_detail: {
            immovable_asset_code: normalizeText(immovableForm.value.immovable_asset_code),
            land_location_detail: normalizeText(immovableForm.value.land_location_detail),
            ownership_status: normalizeText(immovableForm.value.ownership_status),
            zoning_info: normalizeText(immovableForm.value.zoning_info),
            usage_description: normalizeText(immovableForm.value.usage_description),
            has_building: immovableForm.value.has_building,
            boundary_notes: normalizeText(immovableForm.value.boundary_notes),
            asset_custodian_name: normalizeText(immovableForm.value.asset_custodian_name),
            asset_custodian_contact: normalizeText(immovableForm.value.asset_custodian_contact),
            notes: normalizeText(immovableForm.value.notes),
        },
        land_certificates: remaining,
    })
    isSavingCertificates.value = false

    if (success) {
        await loadDetail()
    }
}

const getStatusColor = (status: string) => {
    switch(status) {
        case 'active': return 'success'
        case 'managed': return 'default'
        case 'draft': return 'secondary'
        case 'inactive': return 'warning'
        case 'archived': return 'outline'
        default: return 'outline'
    }
}
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
    <div class="flex items-center gap-4 border-b border-slate-100 pb-4">
      <Button variant="ghost" size="icon" @click="router.back()">
        <ChevronLeft class="h-5 w-5 text-slate-500" />
      </Button>
      <div class="flex-1">
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Detail Aset Wakaf</h1>
        <p class="text-sm font-medium text-slate-500">Buku besar informasi Mauquf spesifik.</p>
      </div>
            <div />
    </div>

    <div v-if="isLoading" class="p-8 text-center text-slate-500 font-semibold">
        Memuat detail aset...
    </div>
    
    <div v-else-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
        {{ errorMessage }}
    </div>

    <div v-else-if="!data" class="p-8 text-center text-slate-500 font-semibold border rounded-3xl border-slate-200 border-dashed bg-slate-50">
        Data aset wakaf (Mauquf) tidak ditemukan.
    </div>

        <div v-else class="space-y-6">
            <div class="grid gap-6 md:grid-cols-3">
        <!-- Identity Card -->
        <Card class="rounded-3xl border-slate-200/70 shadow-sm md:col-span-1 border-indigo-100 bg-gradient-to-br from-indigo-50/50 to-white overflow-hidden h-fit">
            <div class="h-20 bg-indigo-100/50 border-b border-indigo-100/50"></div>
            <CardContent class="p-6 relative -mt-12 text-center">
                <div class="w-24 h-24 rounded-full border-4 border-white bg-slate-100 mx-auto shadow-sm flex items-center justify-center mb-4">
                    <Package class="w-12 h-12 text-slate-400" />
                </div>
                <h2 class="text-xl font-extrabold text-slate-900">{{ data.name }}</h2>
                
                <div class="mt-2 space-y-2">
                    <div class="flex items-center justify-center gap-2">
                         <Hash class="h-3.5 w-3.5 text-indigo-600" />
                         <span class="text-sm font-bold text-slate-600">{{ data.code }}</span>
                    </div>
                    <Badge :variant="getStatusColor(data.status)" class="uppercase text-[10px]">
                        Status: {{ data.status }}
                    </Badge>
                </div>

                <div class="mt-6 space-y-3 pt-6 border-t border-slate-100 text-left">
                     <div class="flex items-center gap-3 text-sm font-medium text-slate-600">
                         <MapPin class="h-4 w-4 text-indigo-600 shrink-0" />
                         <span>{{ data.location || 'Lokasi tidak dispesifikasikan' }}</span>
                     </div>
                </div>
            </CardContent>
        </Card>

        <!-- Details Info -->
        <Card class="rounded-3xl border-slate-200/70 shadow-sm md:col-span-2">
            <CardHeader class="p-6 border-b border-slate-100 bg-slate-50/50">
                <h3 class="font-extrabold tracking-tight text-slate-900 flex items-center gap-2"><BarChart3 class="h-4 w-4 text-indigo-600" /> Spesifikasi Aset</h3>
            </CardHeader>
            <CardContent class="p-6 space-y-6">
                <!-- Data Grid -->
                <div class="grid grid-cols-2 gap-4 rounded-xl border border-slate-100 p-4 bg-slate-50">
                    <div>
                        <p class="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                            <Lock class="h-3 w-3" /> Tipe Pemanfaatan
                        </p>
                        <p class="mt-1 font-semibold text-slate-900 capitalize">{{ data.waqf_type === 'usage' ? 'Sosial (Usage)' : 'Produktif / Komersial' }}</p>
                    </div>
                    <div>
                        <p class="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                            <Clock class="h-3 w-3" /> Durasi / Tempo Wakaf
                        </p>
                        <p class="mt-1 font-semibold text-slate-900 capitalize">{{ data.duration_type === 'perpetual' ? 'Selamanya (Perpetual)' : 'Berjangka (Term)' }}</p>
                    </div>
                </div>

                <div>
                    <p class="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                        <AlignLeft class="h-3.5 w-3.5" /> Deksripsi Detail
                    </p>
                    <p class="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{{ data.description || 'Tidak ada spesifikasi tambahan.' }}</p>
                </div>
            </CardContent>
        </Card>
            </div>

            <Card class="rounded-3xl border-slate-200/70 shadow-sm">
                <CardHeader class="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-row items-center justify-between">
                    <h3 class="font-extrabold tracking-tight text-slate-900">Data Utama WaqfAsset</h3>
                    <Button v-if="!isEditingMain" variant="outline" class="gap-2 rounded-xl" @click="isEditingMain = true">
                        <Pencil class="h-3.5 w-3.5" />
                        Edit Data Utama
                    </Button>
                </CardHeader>
                <CardContent class="p-6">
                    <div v-if="isEditingMain" class="space-y-4">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Kode</label><Input v-model="mainForm.code" class="h-11 rounded-xl" /></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Nama</label><Input v-model="mainForm.name" class="h-11 rounded-xl" /></div>
                        </div>

                        <div class="space-y-1.5">
                            <label class="text-sm font-bold text-slate-700">Asset Item</label>
                            <select v-model="mainForm.asset_item_id" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                                <option value="" disabled>Pilih asset item</option>
                                <option v-for="item in assetItems" :key="item.id" :value="String(item.id)">{{ item.asset_type?.category?.name }} / {{ item.asset_type?.name }} / {{ item.name }}</option>
                            </select>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Jenis Aset</label><select v-model="mainForm.asset_kind" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"><option value="general">General</option><option value="movable">Movable</option><option value="immovable">Immovable</option></select></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Status</label><select v-model="mainForm.status" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"><option value="draft">Draft</option><option value="active">Active</option><option value="managed">Managed</option><option value="inactive">Inactive</option><option value="archived">Archived</option></select></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Durasi</label><select v-model="mainForm.duration_type" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"><option value="perpetual">Perpetual</option><option value="term">Term</option></select></div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Tipe Wakaf</label><select v-model="mainForm.waqf_type" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"><option value="usage">Usage</option><option value="productive">Productive</option></select></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Jumlah Unit</label><Input v-model="mainForm.unit_count" type="number" min="1" class="h-11 rounded-xl" /></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Satuan Unit</label><Input v-model="mainForm.unit_measure" class="h-11 rounded-xl" /></div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Kategori Penggunaan</label><Input v-model="mainForm.usage_category" class="h-11 rounded-xl" /></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Status Pengelolaan</label><Input v-model="mainForm.management_status" class="h-11 rounded-xl" /></div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Kondisi Aset</label><select v-model="mainForm.asset_condition_status" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"><option value="functional">Masih Berfungsi</option><option value="damaged">Rusak</option><option value="unknown">Unknown</option></select></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Status Perawatan</label><select v-model="mainForm.maintenance_status" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"><option value="routine">Routine</option><option value="rare">Rare</option><option value="never">Never</option><option value="unknown">Unknown</option></select></div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Nilai Taksiran</label><Input v-model="mainForm.appraised_value" type="number" class="h-11 rounded-xl" /></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Status Legal</label><Input v-model="mainForm.legal_status" class="h-11 rounded-xl" /></div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Barcode</label><Input v-model="mainForm.barcode_code" class="h-11 rounded-xl" /></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Kode Inventaris</label><Input v-model="mainForm.inventory_code" class="h-11 rounded-xl" /></div>
                        </div>

                        <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Lokasi</label><Input v-model="mainForm.location" class="h-11 rounded-xl" /></div>
                        <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Deskripsi</label><textarea v-model="mainForm.description" rows="3" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" /></div>
                        <label class="inline-flex items-center gap-2 text-sm font-semibold text-slate-700"><input v-model="mainForm.is_complete" type="checkbox" /> Data aset sudah lengkap</label>

                        <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
                            <Button variant="outline" class="rounded-xl h-11 px-6" @click="isEditingMain = false">Batal</Button>
                            <Button class="rounded-xl h-11 px-6 gap-2" :disabled="isSavingMain" @click="saveMainProfile">
                                <Save class="h-4 w-4" />
                                {{ isSavingMain ? 'Menyimpan...' : 'Simpan Data Utama' }}
                            </Button>
                        </div>
                    </div>

                    <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Jenis Aset</p><p class="text-slate-800">{{ data.asset_kind || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Jumlah Unit</p><p class="text-slate-800">{{ data.unit_count ?? '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Satuan Unit</p><p class="text-slate-800">{{ data.unit_measure || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Kategori Penggunaan</p><p class="text-slate-800">{{ data.usage_category || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Status Pengelolaan</p><p class="text-slate-800">{{ data.management_status || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Inspeksi Terakhir</p><p class="text-slate-800">{{ data.last_inspected_at || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Kondisi Aset</p><p class="text-slate-800">{{ data.asset_condition_status || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Status Perawatan</p><p class="text-slate-800">{{ data.maintenance_status || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Nilai Taksiran</p><p class="text-slate-800">{{ data.appraised_value || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Barcode</p><p class="text-slate-800">{{ data.barcode_code || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Kode Inventaris</p><p class="text-slate-800">{{ data.inventory_code || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Data Lengkap</p><p class="text-slate-800">{{ data.is_complete ? 'Ya' : 'Belum' }}</p></div>
                    </div>
                </CardContent>
            </Card>

            <Card v-if="isMovableAsset" class="rounded-3xl border-slate-200/70 shadow-sm">
                <CardHeader class="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-row items-center justify-between">
                    <h3 class="font-extrabold tracking-tight text-slate-900">Movable Asset Detail</h3>
                    <Button v-if="!isEditingMovable" variant="outline" class="gap-2 rounded-xl" @click="isEditingMovable = true">
                        <Pencil class="h-3.5 w-3.5" />
                        {{ data?.movable_detail ? 'Edit Detail' : 'Tambah Detail' }}
                    </Button>
                </CardHeader>
                <CardContent class="p-6">
                    <div v-if="!data?.movable_detail && !isEditingMovable" class="rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-600">
                        Data movable detail belum tersedia.
                    </div>

                    <div v-else-if="isEditingMovable" class="space-y-4">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="space-y-1.5">
                                <label class="text-sm font-bold text-slate-700">Waqf Date</label>
                                <Input v-model="movableForm.waqf_date" type="date" class="h-11 rounded-xl" />
                            </div>
                            <div class="space-y-1.5">
                                <label class="text-sm font-bold text-slate-700">Plate Number</label>
                                <Input v-model="movableForm.plate_number" class="h-11 rounded-xl" />
                            </div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="space-y-1.5">
                                <label class="text-sm font-bold text-slate-700">Color</label>
                                <Input v-model="movableForm.color" class="h-11 rounded-xl" />
                            </div>
                            <div class="space-y-1.5">
                                <label class="text-sm font-bold text-slate-700">Custodian Name</label>
                                <Input v-model="movableForm.asset_custodian_name" class="h-11 rounded-xl" />
                            </div>
                        </div>

                        <div class="space-y-1.5">
                            <label class="text-sm font-bold text-slate-700">Custodian Contact</label>
                            <Input v-model="movableForm.asset_custodian_contact" class="h-11 rounded-xl" />
                        </div>

                        <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
                            <Button variant="outline" class="rounded-xl h-11 px-6" @click="isEditingMovable = false">Batal</Button>
                            <Button class="rounded-xl h-11 px-6 gap-2" :disabled="isSavingMovable" @click="saveMovableDetail">
                                <Save class="h-4 w-4" />
                                {{ isSavingMovable ? 'Menyimpan...' : 'Simpan Movable Detail' }}
                            </Button>
                        </div>
                    </div>

                    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Waqf Date</p><p class="text-slate-800">{{ data.movable_detail.waqf_date || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Plate Number</p><p class="text-slate-800">{{ data.movable_detail.plate_number || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Color</p><p class="text-slate-800">{{ data.movable_detail.color || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Custodian</p><p class="text-slate-800">{{ data.movable_detail.asset_custodian_name || '-' }}</p></div>
                        <div class="md:col-span-2"><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Contact</p><p class="text-slate-800">{{ data.movable_detail.asset_custodian_contact || '-' }}</p></div>
                    </div>
                </CardContent>
            </Card>

            <Card v-if="isImmovableAsset" class="rounded-3xl border-slate-200/70 shadow-sm">
                <CardHeader class="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-row items-center justify-between">
                    <h3 class="font-extrabold tracking-tight text-slate-900">Immovable Asset Detail</h3>
                    <Button v-if="!isEditingImmovable" variant="outline" class="gap-2 rounded-xl" @click="isEditingImmovable = true">
                        <Pencil class="h-3.5 w-3.5" />
                        {{ data?.immovable_detail ? 'Edit Detail' : 'Tambah Detail' }}
                    </Button>
                </CardHeader>
                <CardContent class="p-6 space-y-6">
                    <div v-if="!data?.immovable_detail && !isEditingImmovable" class="rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-600">
                        Data immovable detail belum tersedia.
                    </div>

                    <div v-else-if="isEditingImmovable" class="space-y-4">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Immovable Asset Code</label><Input v-model="immovableForm.immovable_asset_code" class="h-11 rounded-xl" /></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Ownership Status</label><Input v-model="immovableForm.ownership_status" class="h-11 rounded-xl" /></div>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Land Location Detail</label><Input v-model="immovableForm.land_location_detail" class="h-11 rounded-xl" /></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Zoning Info</label><Input v-model="immovableForm.zoning_info" class="h-11 rounded-xl" /></div>
                        </div>
                        <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Usage Description</label><textarea v-model="immovableForm.usage_description" rows="3" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" /></div>
                        <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Boundary Notes</label><textarea v-model="immovableForm.boundary_notes" rows="3" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" /></div>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Custodian Name</label><Input v-model="immovableForm.asset_custodian_name" class="h-11 rounded-xl" /></div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Custodian Contact</label><Input v-model="immovableForm.asset_custodian_contact" class="h-11 rounded-xl" /></div>
                        </div>
                        <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Notes</label><textarea v-model="immovableForm.notes" rows="3" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" /></div>
                        <label class="inline-flex items-center gap-2 text-sm font-semibold text-slate-700"><input v-model="immovableForm.has_building" type="checkbox" /> Has Building</label>

                        <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
                            <Button variant="outline" class="rounded-xl h-11 px-6" @click="isEditingImmovable = false">Batal</Button>
                            <Button class="rounded-xl h-11 px-6 gap-2" :disabled="isSavingImmovable" @click="saveImmovableDetail">
                                <Save class="h-4 w-4" />
                                {{ isSavingImmovable ? 'Menyimpan...' : 'Simpan Immovable Detail' }}
                            </Button>
                        </div>
                    </div>

                    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Immovable Asset Code</p><p class="text-slate-800">{{ data.immovable_detail.immovable_asset_code || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Ownership Status</p><p class="text-slate-800">{{ data.immovable_detail.ownership_status || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Land Location</p><p class="text-slate-800">{{ data.immovable_detail.land_location_detail || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Zoning</p><p class="text-slate-800">{{ data.immovable_detail.zoning_info || '-' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Has Building</p><p class="text-slate-800">{{ data.immovable_detail.has_building ? 'Ya' : 'Tidak' }}</p></div>
                        <div><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Custodian</p><p class="text-slate-800">{{ data.immovable_detail.asset_custodian_name || '-' }}</p></div>
                        <div class="md:col-span-2"><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Usage Description</p><p class="text-slate-800 whitespace-pre-wrap">{{ data.immovable_detail.usage_description || '-' }}</p></div>
                        <div class="md:col-span-2"><p class="text-xs font-bold uppercase tracking-wider text-slate-500">Boundary Notes</p><p class="text-slate-800 whitespace-pre-wrap">{{ data.immovable_detail.boundary_notes || '-' }}</p></div>
                    </div>

                    <div class="pt-6 border-t border-slate-100 space-y-4">
                        <div class="flex items-center justify-between gap-3">
                            <h4 class="text-sm font-black uppercase tracking-wider text-slate-600">Land Certificates</h4>
                            <Button variant="outline" class="gap-2 rounded-xl" @click="openCreateCertificate">
                                <Plus class="h-3.5 w-3.5" />
                                Tambah Sertifikat
                            </Button>
                        </div>

                        <div class="overflow-hidden rounded-2xl border border-slate-200/80">
                            <Table>
                                <TableHeader class="bg-slate-50/60">
                                    <TableRow>
                                        <TableHead class="font-bold text-slate-700">Certificate Number</TableHead>
                                        <TableHead class="font-bold text-slate-700">Waqf Date</TableHead>
                                        <TableHead class="font-bold text-slate-700">Land Area</TableHead>
                                        <TableHead class="font-bold text-slate-700">AIW Number</TableHead>
                                        <TableHead class="font-bold text-slate-700 w-[140px]">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow v-if="landCertificates.length === 0">
                                        <TableCell colspan="5" class="py-10 text-center text-slate-500">Belum ada sertifikat tanah.</TableCell>
                                    </TableRow>
                                    <TableRow v-for="cert in landCertificates" :key="cert.id">
                                        <TableCell class="font-semibold text-slate-900">{{ cert.certificate_number }}</TableCell>
                                        <TableCell>{{ cert.waqf_date || '-' }}</TableCell>
                                        <TableCell>{{ cert.land_area || '-' }} {{ cert.land_area_unit || '' }}</TableCell>
                                        <TableCell>{{ cert.aiw_number || '-' }}</TableCell>
                                        <TableCell>
                                            <div class="flex gap-1">
                                                <Button size="sm" variant="outline" class="rounded-lg" @click="openEditCertificate(cert)">Edit</Button>
                                                <Button size="sm" variant="outline" class="rounded-lg text-rose-600 border-rose-200" @click="removeCertificate(cert.id)">
                                                    <Trash2 class="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>

                        <div v-if="showCertificateForm" class="rounded-2xl border border-slate-200 p-4 space-y-4 bg-slate-50/40">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Certificate Number <span class="text-rose-500">*</span></label><Input v-model="certificateForm.certificate_number" required class="h-11 rounded-xl" /></div>
                                <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Waqf Date</label><Input v-model="certificateForm.waqf_date" type="date" class="h-11 rounded-xl" /></div>
                            </div>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Land Area</label><Input v-model="certificateForm.land_area" type="number" class="h-11 rounded-xl" /></div>
                                <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Land Area Unit</label><Input v-model="certificateForm.land_area_unit" class="h-11 rounded-xl" /></div>
                            </div>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Dimensions</label><Input v-model="certificateForm.dimensions" class="h-11 rounded-xl" /></div>
                                <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">AIW Number</label><Input v-model="certificateForm.aiw_number" class="h-11 rounded-xl" /></div>
                            </div>
                            <div class="space-y-1.5"><label class="text-sm font-bold text-slate-700">Notes</label><textarea v-model="certificateForm.notes" rows="3" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" /></div>

                            <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
                                <Button variant="outline" class="rounded-xl h-11 px-6" @click="resetCertificateForm">Batal</Button>
                                <Button class="rounded-xl h-11 px-6 gap-2" :disabled="isSavingCertificates || !certificateForm.certificate_number.trim()" @click="saveCertificate">
                                    <Save class="h-4 w-4" />
                                    {{ isSavingCertificates ? 'Menyimpan...' : (editingCertificateId ? 'Update Sertifikat' : 'Simpan Sertifikat') }}
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
  </div>
</template>
