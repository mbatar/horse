<script setup lang="ts">
import { computed } from 'vue'
import { useHorseRacingStore } from '@/stores/horseRacing'
import type { Horse } from '@/types'
import RacingLine from './RacingLine.vue'

const horseRacingStore = useHorseRacingStore()
const race = horseRacingStore.race

const currentLap = computed(() => race.currentLap)

const sortedHorses = computed(() => {
  const horses = race.program.laps?.[currentLap.value]?.horses as Horse[]
  if (!horses) return []
  return [...horses].sort((a, b) => a.position - b.position)
})
</script>

<template>
  <div class="h-full flex flex-col min-h-0">
    <div
      class="flex-1 min-h-0"
      v-for="(horse, index) in sortedHorses"
      :key="`${currentLap}-${horse.id}`"
    >
      <RacingLine :horse="horse" :isLast="index === sortedHorses.length - 1" />
    </div>
  </div>
</template>

<style scoped></style>
