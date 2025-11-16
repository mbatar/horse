<script setup lang="ts">
import { onMounted } from 'vue'
import { useHorseRacingStore } from '@/stores/horseRacing'
import RacingHeader from '@/components/layout/RacingHeader.vue'

const horseRacingStore = useHorseRacingStore()

onMounted(() => {
  horseRacingStore.resetStore()
})
</script>

<template>
  <div class="h-screen w-screen overflow-hidden flex flex-col app-background">
    <RacingHeader />
    <div class="flex-1 overflow-hidden">
      <RouterView />
    </div>
  </div>
</template>

<style scoped>
.app-background {
  background: linear-gradient(135deg, #4a7c2a 30%, #3d6b1f 45%, #2d5016 60%);
  background-size: 400% 400%;
  animation: gradientShift 20s ease infinite;
}

@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}
</style>
