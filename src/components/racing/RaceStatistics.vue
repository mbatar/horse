<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
import { useHorseRacingStore } from '@/stores/horseRacing'
import type { Lap, Horse } from '@/types'

const props = defineProps<{
  hideTitle?: boolean
  disableHighlight?: boolean
}>()

const horseRacingStore = useHorseRacingStore()
const race = horseRacingStore.race
const highlightedHorseId = computed(() => horseRacingStore.highlightedHorseId)
const currentLap = computed(() => race.currentLap)
const raceStatus = computed(() => race.status)
const lapRefs = ref<Map<number, HTMLElement>>(new Map())

const scrollToCurrentLap = () => {
  nextTick(() => {
    const lapElement = lapRefs.value.get(currentLap.value)
    if (lapElement) {
      requestAnimationFrame(() => {
        lapElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })
      })
    }
  })
}

defineExpose({
  scrollToCurrentLap,
})

const setLapRef = (el: HTMLElement | null, lapIndex: number) => {
  if (el) {
    lapRefs.value.set(lapIndex, el)
  }
}

watch(
  [currentLap, raceStatus],
  () => {
    if (raceStatus.value === 'running') {
      scrollToCurrentLap()
    }
  },
  { immediate: false },
)

const getSortedHorses = (horses: Horse[]): Horse[] => {
  let isAlreadySorted = true
  for (let i = 0; i < horses.length - 1; i++) {
    const currentHorse = horses[i]
    const nextHorse = horses[i + 1]
    if (currentHorse && nextHorse && currentHorse.position > nextHorse.position) {
      isAlreadySorted = false
      break
    }
  }

  return isAlreadySorted ? horses : [...horses].sort((a, b) => a.position - b.position)
}

const getSortedResults = (results: Horse[]): Horse[] => results
</script>
<template>
  <div class="flex flex-col gap-2 sm:gap-3 md:gap-4">
    <div
      v-for="(lap, index) in race?.program?.laps as Lap[]"
      :key="lap.id"
      :ref="(el) => setLapRef(el as HTMLElement, index)"
      class="grid grid-cols-1 gap-2 sm:gap-3 md:gap-4"
      style="grid-template-rows: auto 1fr"
    >
      <div
        class="text-sm sm:text-base md:text-lg font-bold flex items-center justify-between w-full glass-item p-1.5 sm:p-2 rounded-lg text-white"
        :class="{
          'current-lap-pulse': currentLap === index && raceStatus === 'running',
        }"
      >
        <div class="truncate">{{ lap.name }}</div>
        <div class="ml-2 flex-shrink-0">{{ lap.length }}m</div>
      </div>
      <div class="grid grid-cols-2 gap-2 sm:gap-3 md:gap-4">
        <div class="flex flex-col gap-1 sm:gap-2">
          <div class="flex flex-col gap-0.5 sm:gap-1">
            <div v-for="horse in getSortedHorses(lap.horses)" :key="horse.id">
              <div
                class="px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg text-white/90 text-xs sm:text-sm transition-all duration-300"
                :class="{
                  'cursor-pointer': !props.disableHighlight,
                  'glass-item-highlighted text-white scale-105':
                    !props.disableHighlight && highlightedHorseId === horse.id,
                  'glass-item hover:bg-white/10':
                    !props.disableHighlight && highlightedHorseId !== horse.id,
                  'glass-item': props.disableHighlight,
                  'current-lap-pulse': currentLap === index && raceStatus === 'running',
                }"
                @click="!props.disableHighlight && horseRacingStore.setHighlightedHorse(horse.id)"
              >
                <span class="font-semibold">{{ horse.position }}</span> -
                <span class="truncate inline">{{ horse.name }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="flex flex-col gap-1 sm:gap-2">
          <div v-if="lap.result.length > 0" class="flex flex-col gap-0.5 sm:gap-1">
            <div v-for="result in getSortedResults(lap.result)" :key="result.id">
              <div
                class="px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg text-white/90 text-xs sm:text-sm transition-all duration-300"
                :class="{
                  'cursor-pointer': !props.disableHighlight,
                  'glass-item-highlighted text-white scale-105':
                    !props.disableHighlight && highlightedHorseId === result.id,
                  'glass-item hover:bg-white/10':
                    !props.disableHighlight && highlightedHorseId !== result.id,
                  'glass-item': props.disableHighlight,
                  'current-lap-pulse': currentLap === index && raceStatus === 'running',
                }"
                @click="!props.disableHighlight && horseRacingStore.setHighlightedHorse(result.id)"
              >
                <span class="font-semibold">{{ result.position }}</span> -
                <span class="truncate inline">{{ result.name }}</span>
              </div>
            </div>
          </div>
          <div
            v-else
            class="flex items-center justify-center h-full glass-item p-2 sm:p-3 md:p-4 rounded-lg"
            :class="{
              'current-lap-pulse': currentLap === index && raceStatus === 'running',
            }"
          >
            <div class="text-white/70 text-xs sm:text-sm">Sonuç yok</div>
          </div>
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
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.glass-item-highlighted {
  background: rgba(255, 255, 255, 0.18) !important;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.5) !important;
  box-shadow: 0 0 16px rgba(255, 255, 255, 0.3), 0 4px 12px rgba(0, 0, 0, 0.2) !important;
  font-weight: 600 !important;
  z-index: 10;
  position: relative;
}

.current-lap-pulse {
  animation: pulse-glow 2s ease-in-out infinite;
}

@keyframes pulse-glow {
  0%,
  100% {
    background-color: rgba(255, 255, 255, 0.05);
  }
  50% {
    background-color: rgba(255, 255, 0, 0.15);
  }
}
</style>
