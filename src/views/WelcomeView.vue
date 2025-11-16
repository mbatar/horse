<script setup lang="ts">
import { useHorseRacingStore } from '@/stores/horseRacing'

const horseRacingStore = useHorseRacingStore()
const horseList = horseRacingStore.race.horseList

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
</script>

<template>
  <div class="h-full w-full overflow-y-auto p-3 sm:p-4 md:p-6">
    <div class="w-full">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
        <div
          v-for="horse in horseList"
          :key="horse.id"
          class="glass-card rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5 hover:scale-105 transition-all duration-300 border border-white/20 hover:border-white/40 shadow-xl hover:shadow-2xl cursor-default"
        >
          <div class="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
            <div
              class="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-lg sm:rounded-xl border-2 border-white/30 flex-shrink-0 shadow-lg"
              :style="{ backgroundColor: horse.color }"
            ></div>
            <div class="flex-1">
              <h3 class="font-bold text-base sm:text-lg md:text-xl text-white drop-shadow-md">{{ horse.name }}</h3>
            </div>
          </div>

          <div class="space-y-2 sm:space-y-3">
            <div class="flex items-center justify-between p-1.5 sm:p-2 rounded-lg bg-white/10 backdrop-blur-sm">
              <span class="text-xs sm:text-sm font-medium text-white/90">Kondisyon:</span>
              <span class="text-xs sm:text-sm font-bold drop-shadow-md" :class="{
                'text-red-300': horse.condition <= 10,
                'text-orange-300': horse.condition > 10 && horse.condition < 30,
                'text-green-300': horse.condition >= 30
              }">
                {{ horse.condition }}
              </span>
            </div>

            <div class="flex items-center justify-between p-1.5 sm:p-2 rounded-lg bg-white/10 backdrop-blur-sm">
              <span class="text-xs sm:text-sm font-medium text-white/90">Durum:</span>
              <span
                class="text-xs px-2 sm:px-3 py-1 sm:py-1.5 rounded-full font-semibold backdrop-blur-sm"
                :class="{
                  'bg-red-500/30 text-red-200 border border-red-400/50': horse.condition <= 10,
                  'bg-green-500/30 text-green-200 border border-green-400/50': horse.condition > 10
                }"
              >
                {{ horse.condition <= 10 ? 'Yarışa Katılamaz' : 'Yarışa Katılabilir' }}
              </span>
            </div>

            <div class="pt-2 sm:pt-3 border-t border-white/20">
              <div class="flex gap-0.5 sm:gap-1 items-center">
                <div
                  v-for="segment in 5"
                  :key="segment"
                  class="w-4 h-5 sm:w-5 sm:h-6 rounded-md transition-all duration-300 shadow-md"
                  :style="{
                    backgroundColor:
                      segment <= getBatteryLevel(horse.condition)
                        ? getBatteryColor(horse.condition)
                        : 'rgba(255, 255, 255, 0.2)',
                  }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.glass-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
</style>

