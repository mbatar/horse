<script setup lang="ts">
import { computed } from 'vue'
import { useHorseRacingStore } from '@/stores/horseRacing'
import RacingLines from './RacingLines.vue'

const horseRacingStore = useHorseRacingStore()
const race = horseRacingStore.race

const currentLap = computed(() => race.currentLap)
</script>

<template>
  <div
    v-if="race?.program?.laps?.[currentLap]?.horses"
    class="h-full overflow-hidden flex flex-col min-h-0"
    :key="`track-${currentLap}`"
  >
    <RacingLines />
  </div>
</template>
