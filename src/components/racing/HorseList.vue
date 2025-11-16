<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue'
import { useHorseRacingStore } from '@/stores/horseRacing'

const horseRacingStore = useHorseRacingStore()
const horseList = horseRacingStore.race.horseList
const horseRefs = ref<Map<string, HTMLElement>>(new Map())
const highlightedHorseId = computed(() => horseRacingStore.highlightedHorseId)

const getBatteryLevel = (condition: number) => {
  return Math.ceil((condition / 100) * 5)
}

const getBatteryColor = (condition: number) => {
  if (condition >= 80) return '#86efac'
  if (condition >= 60) return '#4ade80'
  if (condition >= 40) return '#facc15'
  if (condition >= 20) return '#f97316'
  return '#ef4444'
}

const setHorseRef = (el: HTMLElement | null, horseId: string) => {
  if (el) {
    horseRefs.value.set(horseId, el)
  }
}

const scrollToHorse = (horseId: string | null) => {
  if (!horseId) return

  nextTick(() => {
    const horseElement = horseRefs.value.get(horseId)
    if (horseElement) {
      requestAnimationFrame(() => {
        horseElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })
      })
    }
  })
}

watch(
  highlightedHorseId,
  (horseId, oldHorseId) => {
    if (horseId && horseId !== oldHorseId) {
      setTimeout(() => {
        scrollToHorse(horseId)
      }, 100)
    }
  },
  { flush: 'post' },
)
</script>

<template>
  <div class="flex flex-col gap-1.5 sm:gap-2">
    <div
      v-for="(horse, index) in horseList"
      :key="horse.name"
      :ref="(el) => setHorseRef(el as HTMLElement, horse.id)"
      :id="index === 0 ? 'intro-horse-click' : undefined"
      class="flex gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg sm:rounded-xl justify-between items-center transition-transform duration-300"
      :class="{
        'glass-item-highlighted cursor-pointer scale-110':
          highlightedHorseId === horse.id && horse.condition > 10,
        'glass-item border border-white/10 hover:border-white/30 cursor-pointer':
          highlightedHorseId !== horse.id && horse.condition > 10,
        'opacity-50 cursor-not-allowed border border-red-500/30 bg-red-500/10':
          horse.condition <= 10,
      }"
      @click="horse.condition > 10 && horseRacingStore.setHighlightedHorse(horse.id)"
    >
      <div class="flex gap-2 sm:gap-3 items-center min-w-0 flex-1">
        <div
          class="w-5 h-5 sm:w-6 sm:h-6 rounded-[2px] border border-gray-200 flex-shrink-0"
          :style="{ backgroundColor: horse.color }"
        ></div>
        <div
          class="font-medium text-sm sm:text-base truncate"
          :class="{
            'text-white': horse.condition > 10,
            'text-gray-400': horse.condition <= 10,
          }"
        >
          {{ horse.name }}
        </div>
      </div>

      <!-- Kondisyon göstergesi -->
      <div class="flex items-center gap-1 sm:gap-1.5 relative group flex-shrink-0">
        <!-- Kondisyon gövdesi -->
        <div class="flex gap-0.5 items-center">
          <div
            v-for="segment in 5"
            :key="segment"
            class="w-2.5 h-3 sm:w-3 sm:h-4 rounded transition-all duration-300"
            :style="{
              backgroundColor:
                segment <= getBatteryLevel(horse.condition)
                  ? getBatteryColor(horse.condition)
                  : '#e5e7eb',
            }"
          ></div>
        </div>
        <!-- Tooltip -->
        <div
          class="absolute right-0 top-full mt-1 px-2 py-1 glass-item text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-10 border border-white/20"
        >
          Kondisyon: {{ horse.condition }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.glass-item {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
}

.glass-item-highlighted {
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.15);
}
</style>
