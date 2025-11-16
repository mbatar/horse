<script setup lang="ts">
import { computed } from 'vue'
import { useHorseRacingStore } from '@/stores/horseRacing'
import type { Horse } from '@/types'
import RacingHorse from './RacingHorse.vue'

const props = defineProps<{
  horse: Horse
  isLast: boolean
}>()

const horseRacingStore = useHorseRacingStore()
const highlightedHorseId = computed(() => horseRacingStore.highlightedHorseId)
const isHighlighted = computed(() => highlightedHorseId.value === props.horse.id)
</script>

<template>
  <div
    class="flex items-center h-full"
    :class="{
      'highlighted-line': isHighlighted,
    }"
  >
    <div
      class="border border-green-500/80 bg-green-500/80 backdrop-blur-sm text-white px-1 sm:px-2 py-0.5 sm:py-1 w-8 sm:w-10 md:w-12 flex items-center justify-center h-full font-bold shadow-lg text-xs sm:text-sm md:text-base"
      :class="{
        'highlighted-position': isHighlighted,
      }"
    >
      {{ horse.position }}
    </div>
    <div
      class="border border-dashed border-l-0 flex-1 border-r-0 horse-wrapper relative overflow-hidden border-white/30 h-full min-h-0 flex items-center"
      :class="{
        'border-b-0': !isLast,
        'highlighted-wrapper': isHighlighted,
      }"
    >
      <div
        class="absolute right-0 top-0 bottom-0 w-1 sm:w-1.5 bg-red-500 z-20 finish-line"
        style="
          box-shadow:
            0 0 12px rgba(239, 68, 68, 0.8),
            inset 0 0 8px rgba(239, 68, 68, 0.4);
        "
      ></div>
      <RacingHorse :horse="horse" />
    </div>
  </div>
</template>

<style scoped>
.highlighted-line {
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.2);
  border-radius: 4px;
}

.highlighted-position {
  border-color: rgba(255, 255, 255, 0.4);
  box-shadow: 0 0 6px rgba(255, 255, 255, 0.2);
}

.highlighted-wrapper {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  border-style: solid !important;
  box-shadow: 0 0 6px rgba(255, 255, 255, 0.15);
}

.finish-line {
  animation: finish-line-pulse 2s ease-in-out infinite;
}

@keyframes finish-line-pulse {
  0%,
  100% {
    opacity: 1;
    box-shadow:
      0 0 12px rgba(239, 68, 68, 0.8),
      inset 0 0 8px rgba(239, 68, 68, 0.4);
  }
  50% {
    opacity: 0.9;
    box-shadow:
      0 0 16px rgba(239, 68, 68, 1),
      inset 0 0 10px rgba(239, 68, 68, 0.6);
  }
}
</style>
