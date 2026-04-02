<script setup lang="ts">
import { ref } from 'vue'
import { Eye, Shield, Landmark, Users, Briefcase, Eye as EyeIcon } from 'lucide-vue-next'
import { useMockAuth } from '~/composables/useMockAuth'

const { currentUser, switchUser } = useMockAuth()
const isExpanded = ref(false)

const handleSwitch = (key: string) => {
  switchUser(key)
  isExpanded.value = false
}
</script>

<template>
  <div class="fixed bottom-6 right-6 z-[100] font-sans">
    <!-- Panel -->
    <div 
      v-if="isExpanded" 
      class="absolute bottom-16 right-0 mb-4 w-72 origin-bottom-right rounded-3xl border border-slate-200/80 bg-white/90 p-4 shadow-2xl shadow-indigo-500/10 backdrop-blur-xl transition-all duration-300 animate-in zoom-in-95"
    >
      <div class="mb-3 border-b border-slate-100 pb-3">
        <p class="text-[10px] font-black uppercase tracking-widest text-indigo-500">Mode Simulasi Auth</p>
        <p class="text-xs font-medium text-slate-500 mt-0.5">Tes adaptive UI berdasarkan organisasi</p>
      </div>
      <div class="space-y-1 max-h-[60vh] overflow-y-auto pr-1">
        <!-- SYSTEM -->
        <button 
          @click="handleSwitch('system_admin')"
          class="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-all hover:bg-slate-50"
          :class="currentUser.id === 'USR-01' ? 'bg-indigo-50 border border-indigo-100 shadow-sm' : 'border border-transparent'"
        >
          <div class="rounded-xl bg-indigo-100 p-2 text-indigo-700">
            <Shield class="h-4 w-4" />
          </div>
          <div>
            <p class="text-[13px] font-bold text-slate-900 leading-tight">Super Admin</p>
            <p class="text-[10px] text-slate-500 font-medium">System Level • Full Access</p>
          </div>
        </button>

        <div class="my-2 border-t border-slate-100"></div>

        <!-- ORGANIZATION -->
        <button 
          @click="handleSwitch('org_admin')"
          class="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-all hover:bg-slate-50"
          :class="currentUser.id === 'USR-02' ? 'bg-amber-50 border border-amber-100 shadow-sm' : 'border border-transparent'"
        >
          <div class="rounded-xl bg-amber-100 p-2 text-amber-700">
            <Landmark class="h-4 w-4" />
          </div>
          <div>
            <p class="text-[13px] font-bold text-slate-900 leading-tight">Org Admin</p>
            <p class="text-[10px] text-slate-500 font-medium">Organization • Execute</p>
          </div>
        </button>

        <button 
          @click="handleSwitch('org_nadzir')"
          class="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-all hover:bg-slate-50"
          :class="currentUser.id === 'USR-03' ? 'bg-orange-50 border border-orange-100 shadow-sm' : 'border border-transparent'"
        >
          <div class="rounded-xl bg-orange-100 p-2 text-orange-700">
            <EyeIcon class="h-4 w-4" />
          </div>
          <div>
            <p class="text-[13px] font-bold text-slate-900 leading-tight">Org Nadzir</p>
            <p class="text-[10px] text-slate-500 font-medium">Organization • View/Approve</p>
          </div>
        </button>

        <div class="my-2 border-t border-slate-100"></div>

        <!-- BRANCH -->
        <button 
          @click="handleSwitch('branch_admin')"
          class="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-all hover:bg-slate-50"
          :class="currentUser.id === 'USR-04' ? 'bg-emerald-50 border border-emerald-100 shadow-sm' : 'border border-transparent'"
        >
          <div class="rounded-xl bg-emerald-100 p-2 text-emerald-700">
            <Briefcase class="h-4 w-4" />
          </div>
          <div>
            <p class="text-[13px] font-bold text-slate-900 leading-tight">Branch Admin</p>
            <p class="text-[10px] text-slate-500 font-medium">Branch • Daily Operations</p>
          </div>
        </button>

        <button 
          @click="handleSwitch('branch_nadzir')"
          class="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-all hover:bg-slate-50"
          :class="currentUser.id === 'USR-05' ? 'bg-teal-50 border border-teal-100 shadow-sm' : 'border border-transparent'"
        >
          <div class="rounded-xl bg-teal-100 p-2 text-teal-700">
            <Users class="h-4 w-4" />
          </div>
          <div>
            <p class="text-[13px] font-bold text-slate-900 leading-tight">Branch Nadzir</p>
            <p class="text-[10px] text-slate-500 font-medium">Branch • Monitor Performance</p>
          </div>
        </button>
      </div>
    </div>

    <!-- Toggle Button -->
    <button 
      @click="isExpanded = !isExpanded"
      class="group flex h-14 items-center gap-3 rounded-full bg-slate-900 pl-4 pr-5 text-white shadow-xl shadow-slate-900/20 transition-all hover:scale-105 hover:bg-slate-800"
    >
      <div class="rounded-full bg-slate-800 p-1.5 transition-colors group-hover:bg-slate-700">
        <Eye class="h-4 w-4" />
      </div>
      <div class="text-left leading-none">
        <p class="text-[10px] font-medium text-slate-400">View as:</p>
        <p class="text-xs font-bold">{{ currentUser.name }}</p>
      </div>
    </button>
  </div>
</template>
