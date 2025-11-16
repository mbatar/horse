<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useHorseRacingStore } from '@/stores/horseRacing'
import RaceStatistics from '../racing/RaceStatistics.vue'
import HorseList from '../racing/HorseList.vue'
import IconHorse from '../icons/IconHorse.vue'

const router = useRouter()
const route = useRoute()
const horseRacingStore = useHorseRacingStore()

const isRunning = computed(() => horseRacingStore.race.status === 'running')
const isHomePage = computed(() => route.path === '/')
const showProgramModal = ref(false)
const showHorseListModal = ref(false)
const statisticsRef = ref<InstanceType<typeof RaceStatistics> | null>(null)

watch(
  () => horseRacingStore.shouldOpenHorseListModal,
  (shouldOpen) => {
    if (shouldOpen) {
      showHorseListModal.value = true
      horseRacingStore.resetHorseListModal()
      nextTick(() => {
        const currentHorseId = horseRacingStore.highlightedHorseId
        if (currentHorseId) {
          horseRacingStore.highlightedHorseId = null
          nextTick(() => {
            horseRacingStore.highlightedHorseId = currentHorseId
          })
        }
      })
    }
  },
)

watch(
  () => horseRacingStore.shouldOpenProgramModal,
  (shouldOpen) => {
    if (shouldOpen) {
      showProgramModal.value = true
      horseRacingStore.resetProgramModal()
    }
  },
)

watch(
  () => showProgramModal.value,
  (isOpen) => {
    if (isOpen) {
      nextTick(() => {
        setTimeout(() => {
          statisticsRef.value?.scrollToCurrentLap()
        }, 300)
      })
    }
  },
)

const closeProgramModal = () => {
  showProgramModal.value = false
  horseRacingStore.resetProgramModal()
}

const closeHorseListModal = () => {
  showHorseListModal.value = false
  horseRacingStore.resetHorseListModal()
  horseRacingStore.highlightedHorseId = null
}

const handleRaceButtonClick = () => {
  if (isRunning.value) {
    horseRacingStore.pauseRace()
  } else {
    horseRacingStore.startRace()
  }
}

const handleGenerateProgram = () => {
  horseRacingStore.generateProgram()
  router.push('/racing')
}
</script>

<template>
  <div
    class="flex items-center gap-2 sm:gap-3 w-full justify-between p-2 sm:p-3 md:p-4 glass-header border-b border-white/20"
  >
    <button
      class="flex items-center gap-2 sm:gap-3 cursor-pointer transition-all duration-300 hover:scale-105 active:scale-100"
      @click="router.push('/')"
    >
      <IconHorse
        class="w-12 h-12 sm:w-14 sm:h-10 md:w-16 md:h-12 scale-x-[-1]"
        :style="{ fill: '#ffffff', stroke: '#ffffff' }"
      />
    </button>
    <div id="intro-header-buttons" class="flex items-center gap-1.5 sm:gap-2 md:gap-3 flex-wrap">
      <button
        v-if="!isHomePage"
        class="glass-button text-white p-1.5 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 active:scale-100 border border-white/20 hover:border-white/40 flex items-center justify-center"
        @click="router.push('/')"
      >
        <svg
          class="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
          />
        </svg>
      </button>
      <button
        v-if="isHomePage"
        class="glass-button text-white px-3 py-1.5 sm:px-4 sm:py-2 md:px-5 md:py-2.5 rounded-lg sm:rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 active:scale-100 text-xs sm:text-sm md:text-base font-semibold border border-white/20 hover:border-white/40"
        @click="handleGenerateProgram"
      >
        Program Oluştur
      </button>
      <button
        v-if="!isHomePage && horseRacingStore.race.program?.laps?.length > 0"
        class="glass-button text-white p-1.5 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 active:scale-100 border border-white/20 hover:border-white/40 flex items-center justify-center"
        @click="handleRaceButtonClick"
      >
        <!-- Play Icon -->
        <svg
          v-if="!isRunning"
          class="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M8 5v14l11-7z" />
        </svg>
        <!-- Pause Icon -->
        <svg
          v-else
          class="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
        </svg>
      </button>
    </div>

    <!-- Mobil Modal - Yarış Programı -->
    <Teleport to="body">
      <Transition name="modal-slide">
        <div
          v-if="showProgramModal"
          class="fixed inset-0 z-50 lg:hidden"
          @click="closeProgramModal"
        >
          <!-- Backdrop -->
          <div class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>

          <!-- Modal Content -->
          <div
            class="modal-content absolute bottom-0 left-0 right-0 bg-gradient-to-b from-green-900/95 to-green-800/95 backdrop-blur-xl rounded-t-3xl shadow-2xl h-[88vh] max-h-[88vh] overflow-hidden flex flex-col"
            @click.stop
          >
            <!-- Modal Header -->
            <div class="flex items-center justify-between p-4 border-b border-white/20">
              <h2 class="text-lg font-bold text-white">Yarış Programı</h2>
              <button
                class="glass-button text-white p-2 rounded-lg cursor-pointer transition-all duration-300 hover:scale-105 active:scale-100"
                @click="closeProgramModal"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <!-- Modal Body - Statistics -->
            <div class="flex-1 overflow-y-auto p-4">
              <RaceStatistics ref="statisticsRef" :hide-title="true" :disable-highlight="true" />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Mobil Modal - At Listesi -->
    <Teleport to="body">
      <Transition name="modal-slide">
        <div
          v-if="showHorseListModal"
          class="fixed inset-0 z-50 lg:hidden"
          @click="closeHorseListModal"
        >
          <!-- Backdrop -->
          <div class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>

          <!-- Modal Content -->
          <div
            class="modal-content absolute bottom-0 left-0 right-0 bg-gradient-to-b from-green-900/95 to-green-800/95 backdrop-blur-xl rounded-t-3xl shadow-2xl h-[88vh] max-h-[88vh] overflow-hidden flex flex-col"
            @click.stop
          >
            <!-- Modal Header -->
            <div class="flex items-center justify-between p-4 border-b border-white/20">
              <h2 class="text-lg font-bold text-white">At Listesi</h2>
              <button
                class="glass-button text-white p-2 rounded-lg cursor-pointer transition-all duration-300 hover:scale-105 active:scale-100"
                @click="closeHorseListModal"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <!-- Modal Body - HorseList -->
            <div class="flex-1 overflow-y-auto p-4">
              <HorseList />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.glass-header {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.glass-button {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  outline: none;
}

.glass-button:focus {
  outline: none;
}

/* Modal Slide Animation */
.modal-slide-enter-active {
  transition: opacity 0.3s ease;
}

.modal-slide-enter-active .modal-content {
  transition: transform 0.3s ease-out;
}

.modal-slide-leave-active {
  transition: opacity 0.3s ease;
}

.modal-slide-leave-active .modal-content {
  transition: transform 0.3s ease-in;
}

.modal-slide-enter-from {
  opacity: 0;
}

.modal-slide-enter-from .modal-content {
  transform: translateY(100%);
}

.modal-slide-leave-to {
  opacity: 0;
}

.modal-slide-leave-to .modal-content {
  transform: translateY(100%);
}
</style>
