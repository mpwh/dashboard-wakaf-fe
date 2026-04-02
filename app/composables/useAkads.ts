import { ref, computed } from 'vue'

export type AkadFormStep = 1 | 2 | 3 | 4 | 5 | 6

export interface AkadStakeholder {
  id?: number | string
  name: string
  nik?: string
  phone?: string
  address?: string
  is_primary?: boolean
}

export interface AkadShigat {
  deed_number: string
  pledged_at: string
  summary: string
  version?: string
  is_active?: boolean
}

export interface AkadAssetDetail {
  asset_item_id?: number | null
  asset_kind: 'general' | 'movable' | 'immovable'
  unit_count?: number | null
  unit_measure?: string | null
  usage_category?: string | null
  management_status?: string | null
  asset_condition_status: 'functional' | 'damaged' | 'unknown'
  maintenance_status: 'routine' | 'rare' | 'never' | 'unknown'
  appraised_value?: number | null
  barcode_code?: string | null
  inventory_code?: string | null
  is_complete?: boolean
  legal_status?: string | null
}

export interface AkadFormData {
  // Step 1: Data Aset Induk
  asetName: string
  asetKind: 'general' | 'movable' | 'immovable'
  asetCategory: string
  asetType: string
  asetItem: number | null
  location: string

  // Step 2: Para Pihak Akad
  wakifs: AkadStakeholder[]
  nazhirs: AkadStakeholder[]
  mauqufAlaih: AkadStakeholder[]

  // Step 3: Detail Akad & Shigat
  shigat: AkadShigat

  // Step 4: Dokumen Legalitas
  aiw?: {
    number: string
    date: string
    document?: File | string
  }
  landCertificates?: Array<{
    certificate_number: string
    waqf_date?: string
    land_area?: number
    land_area_unit?: string
    dimensions?: string
    aiw_number?: string
    notes?: string
  }>
  supportingDocuments?: Array<{
    type: 'bpkb' | 'stnk' | 'aiw' | 'other'
    file?: File
    notes?: string
  }>

  // Step 5: Detail Teknis Aset
  assetDetail: AkadAssetDetail

  // Step 6: Review (read-only)
  status?: 'draft' | 'submitted'
}

export interface ValidationError {
  field: string
  message: string
}

export const useAkads = () => {
  const currentStep = ref<AkadFormStep>(1)
  const isSubmitting = ref(false)
  const isLoading = ref(false)
  const errorMessage = ref<string | null>(null)
  const validationErrors = ref<ValidationError[]>([])

  const initialFormData: AkadFormData = {
    asetName: '',
    asetKind: 'general',
    asetCategory: '',
    asetType: '',
    asetItem: null,
    location: '',
    wakifs: [{ name: '', nik: '', phone: '', address: '', is_primary: true }],
    nazhirs: [{ name: '', nik: '', phone: '', address: '', is_primary: true }],
    mauqufAlaih: [],
    shigat: {
      deed_number: '',
      pledged_at: '',
      summary: '',
      version: '1',
      is_active: true
    },
    assetDetail: {
      asset_kind: 'general',
      asset_condition_status: 'unknown',
      maintenance_status: 'unknown'
    }
  }

  const formData = ref<AkadFormData>(JSON.parse(JSON.stringify(initialFormData)))

  const steps = [
    { id: 1, title: 'Identitas Aset', icon: 'Boxes', description: 'Data aset induk dan master' },
    { id: 2, title: 'Para Pihak Akad', icon: 'Users', description: 'Wakif, Nazhir, Mauquf Alaih' },
    { id: 3, title: 'Detail Akad', icon: 'FileText', description: 'Shigat dan ikrar' },
    { id: 4, title: 'Dokumen Legal', icon: 'Shield', description: 'AIW, sertifikat, lampiran' },
    { id: 5, title: 'Detail Teknis', icon: 'Sliders', description: 'Spesifikasi aset sesuai jenis' },
    { id: 6, title: 'Review Final', icon: 'CheckCircle', description: 'Verifikasi dan submit' }
  ]

  const totalSteps = 6

  const progressPercentage = computed(() => {
    return ((currentStep.value - 1) / (totalSteps - 1)) * 100
  })

  const stepCompletion = computed(() => {
    return {
      step1: formData.value.asetName.trim().length > 0 && formData.value.asetItem !== null,
      step2: true, // Optional - bisa ditambah di detail page
      step3: formData.value.shigat.deed_number.trim().length > 0 && formData.value.shigat.pledged_at.length > 0,
      step4: true, // Optional
      step5: true, // Optional
      step6: true // Review only
    }
  })

  const canProceedToNextStep = computed(() => {
    switch (currentStep.value) {
      case 1:
        return stepCompletion.value.step1
      case 2:
        return true // Optional step
      case 3:
        return stepCompletion.value.step3
      case 4:
        return true
      case 5:
        return true
      case 6:
        return false
      default:
        return false
    }
  })

  const nextStep = () => {
    if (currentStep.value < totalSteps && canProceedToNextStep.value) {
      currentStep.value = (currentStep.value + 1) as AkadFormStep
    }
  }

  const prevStep = () => {
    if (currentStep.value > 1) {
      currentStep.value = (currentStep.value - 1) as AkadFormStep
    }
  }

  const goToStep = (step: AkadFormStep) => {
    if (step >= 1 && step <= totalSteps) {
      currentStep.value = step
    }
  }

  const addWakif = () => {
    formData.value.wakifs.push({ name: '', nik: '', phone: '', address: '', is_primary: false })
  }

  const removeWakif = (index: number) => {
    if (formData.value.wakifs.length > 1) {
      formData.value.wakifs.splice(index, 1)
    }
  }

  const addNazhir = () => {
    formData.value.nazhirs.push({ name: '', nik: '', phone: '', address: '', is_primary: false })
  }

  const removeNazhir = (index: number) => {
    if (formData.value.nazhirs.length > 1) {
      formData.value.nazhirs.splice(index, 1)
    }
  }

  const setWakifPrimary = (index: number) => {
    formData.value.wakifs.forEach((_, i) => {
      formData.value.wakifs[i].is_primary = i === index
    })
  }

  const setNazhirPrimary = (index: number) => {
    formData.value.nazhirs.forEach((_, i) => {
      formData.value.nazhirs[i].is_primary = i === index
    })
  }

  const validateForm = (): boolean => {
    validationErrors.value = []

    // Step 1: Validasi identitas aset (REQUIRED)
    if (!formData.value.asetName.trim()) {
      validationErrors.value.push({ field: 'asetName', message: 'Nama aset wajib diisi' })
    }
    if (!formData.value.asetItem) {
      validationErrors.value.push({ field: 'asetItem', message: 'Item aset wajib dipilih' })
    }
    if (!formData.value.location.trim()) {
      validationErrors.value.push({ field: 'location', message: 'Lokasi aset wajib diisi' })
    }

    // Step 3: Validasi shigat (REQUIRED - untuk akad)
    if (!formData.value.shigat.deed_number.trim()) {
      validationErrors.value.push({ field: 'deed_number', message: 'Nomor Akad/AIW wajib diisi' })
    }
    if (!formData.value.shigat.pledged_at) {
      validationErrors.value.push({ field: 'pledged_at', message: 'Tanggal ikrar wajib diisi' })
    }
    if (!formData.value.shigat.summary.trim()) {
      validationErrors.value.push({ field: 'summary', message: 'Ringkasan shigat wajib diisi' })
    }

    // Step 2: Validasi para pihak (OPTIONAL di form awal, akan ditambah di detail page)
    // Minimal 1 wakif dan 1 nazhir dapat ditambah di form, tapi tidak wajib saat submit awal
    // Bisa langsung di-submit kemudian di-kelola di detail page

    return validationErrors.value.length === 0
  }

  const resetForm = () => {
    formData.value = JSON.parse(JSON.stringify(initialFormData))
    currentStep.value = 1
    errorMessage.value = null
    validationErrors.value = []
  }

  const submitForm = async () => {
    if (!validateForm()) {
      errorMessage.value = 'Formulir tidak lengkap. Periksa kembali data Anda.'
      console.warn('Validation errors:', validationErrors.value)
      return { success: false, error: errorMessage.value }
    }

    isSubmitting.value = true
    errorMessage.value = null

    try {
      const apiFetch = useApi()

      // Prepare payload according to WaqfAsset API structure
      // Note: wakifs/nazhirs akan ditambahkan di detail page setelah aset dibuat
      const payload = {
        name: formData.value.asetName,
        code: `AIW-${new Date().getTime()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
        asset_item_id: formData.value.asetItem,
        asset_kind: formData.value.asetKind,
        location: formData.value.location,
        asset_condition_status: formData.value.assetDetail.asset_condition_status,
        maintenance_status: formData.value.assetDetail.maintenance_status,
        appraised_value: formData.value.assetDetail.appraised_value || null,
        barcode_code: formData.value.assetDetail.barcode_code || null,
        inventory_code: formData.value.assetDetail.inventory_code || null,
        is_complete: formData.value.assetDetail.is_complete ?? true,
        legal_status: formData.value.assetDetail.legal_status || null,
        duration_type: 'perpetual',
        waqf_type: 'usage',
        status: 'draft',
        description: formData.value.shigat.summary
      }

      console.log('Submitting WaqfAsset payload:', JSON.stringify(payload, null, 2))

      // Create WaqfAsset
      const response = await apiFetch('/api/waqf-assets/', {
        method: 'POST',
        body: payload
      })

      console.log('API Response:', response)

      if (!response) {
        throw new Error('API mengembalikan response kosong')
      }

      // Handle berbagai format response (bisa { id, ...} atau { data: { id, ...} })
      const assetData = response.data || response
      const waqfAssetId = assetData?.id || response?.id

      if (!waqfAssetId) {
        console.error('No ID in response:', { response, assetData })
        throw new Error(`Gagal mendapatkan ID aset dari server. Response: ${JSON.stringify(response).substring(0, 200)}`)
      }

      console.log('WaqfAsset created with ID:', waqfAssetId)

      // Create Shigat (optional, bisa gagal tanpa block submission)
      try {
        const shigatResponse = await apiFetch(`/api/waqf-assets/${waqfAssetId}/shigats/`, {
          method: 'POST',
          body: {
            deed_number: formData.value.shigat.deed_number,
            pledged_at: formData.value.shigat.pledged_at,
            summary: formData.value.shigat.summary,
            version: formData.value.shigat.version || '1',
            is_active: formData.value.shigat.is_active ?? true
          }
        })
        console.log('Shigat created:', shigatResponse)
      } catch (err) {
        console.warn('Warning: Gagal membuat shigat:', err)
        // Non-blocking - tidak menggagalkan submission
      }

      // Note: Stakeholder (wakif/nazhir/beneficiaries) akan ditambahkan di detail page
      // karena membutuhkan ID dari Stakeholder master data

      formData.value.status = 'submitted'
      console.log('Form submitted successfully. Asset ID:', waqfAssetId)
      return { success: true, assetId: waqfAssetId }
    } catch (error: any) {
      const errMsg = error?.data?.detail || error?.message || 'Gagal menyimpan Akad. Silakan coba lagi.'
      errorMessage.value = errMsg
      console.error('Submit error details:', {
        error,
        message: error?.message,
        data: error?.data,
        status: error?.status
      })
      return { success: false, error: errMsg }
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    currentStep,
    isSubmitting,
    isLoading,
    errorMessage,
    validationErrors,
    formData,
    steps,
    totalSteps,
    progressPercentage,
    stepCompletion,
    canProceedToNextStep,
    nextStep,
    prevStep,
    goToStep,
    addWakif,
    removeWakif,
    addNazhir,
    removeNazhir,
    setWakifPrimary,
    setNazhirPrimary,
    validateForm,
    resetForm,
    submitForm
  }
}
