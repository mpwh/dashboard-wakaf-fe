type WakifItem = {
  id: number
  name: string
  wakif_type: 'personal' | 'collective' | string
  user_id: number | null
  representative_id: number | null
  description: string | null
  member_user_ids: number[]
  created_at: string
  updated_at: string
}

type WakifPayload = {
  name: string
  wakif_type: 'personal' | 'collective'
  description?: string | null
  representative_id?: number | null
  user_id?: number | null
  member_user_ids?: number[]
}

export const useWakifs = () => {
  const items = useState<WakifItem[]>('wakif.items', () => [])
  const isLoading = useState<boolean>('wakif.loading', () => false)
  const errorMessage = useState<string | null>('wakif.error', () => null)

  const fetchWakifs = async () => {
    isLoading.value = true
    errorMessage.value = null

    try {
      const response = await $fetch<WakifItem[]>('/api/wakifs/')
      items.value = Array.isArray(response) ? response : []
    } catch (error: any) {
      items.value = []
      errorMessage.value = error?.data?.detail || error?.message || 'Gagal memuat data wakif. Pastikan backend aktif di 127.0.0.1:8000.'
    } finally {
      isLoading.value = false
    }
  }

  const createWakif = async (payload: WakifPayload) => {
    errorMessage.value = null

    try {
      await $fetch('/api/wakifs/', {
        method: 'POST',
        body: {
          ...payload,
          description: payload.description || '',
          representative_id: payload.representative_id ?? null,
          user_id: payload.user_id ?? null,
          member_user_ids: payload.member_user_ids ?? [],
        },
      })
      await fetchWakifs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal menambah wakif.'
      return false
    }
  }

  const updateWakif = async (id: number, payload: WakifPayload) => {
    errorMessage.value = null

    try {
      await $fetch(`/api/wakifs/${id}/`, {
        method: 'PATCH',
        body: {
          ...payload,
          description: payload.description || '',
          representative_id: payload.representative_id ?? null,
          user_id: payload.user_id ?? null,
          member_user_ids: payload.member_user_ids ?? [],
        },
      })
      await fetchWakifs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal memperbarui wakif.'
      return false
    }
  }

  const deleteWakif = async (id: number) => {
    errorMessage.value = null

    try {
      await $fetch(`/api/wakifs/${id}/`, {
        method: 'DELETE',
      })
      await fetchWakifs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal menghapus wakif.'
      return false
    }
  }

  return {
    items,
    isLoading,
    errorMessage,
    fetchWakifs,
    createWakif,
    updateWakif,
    deleteWakif,
  }
}
