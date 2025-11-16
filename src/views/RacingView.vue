<script setup lang="ts">
import { computed, onMounted, nextTick } from 'vue'
import introJs from 'intro.js'
import HorseList from '@/components/racing/HorseList.vue'
import RaceStatistics from '@/components/racing/RaceStatistics.vue'
import RacingTrack from '@/components/racing/RacingTrack.vue'
import { useHorseRacingStore } from '@/stores/horseRacing'

const horseRacingStore = useHorseRacingStore()

// Mobil kontrolü
const isMobile = () => {
  return window.innerWidth < 1024 // lg breakpoint
}

// Desktop tour
const startDesktopTour = () => {
  nextTick(() => {
    const intro = introJs()
    intro.setOptions({
      steps: [
        {
          element: '#intro-header-buttons',
          intro:
            '🏠 <strong>Header Butonları</strong><br><br>Ana sayfaya dönmek için ev ikonu, yarışı başlatmak/durdurmak için play/pause butonu kullanabilirsiniz.',
          position: 'bottom',
        },
        {
          element: '#intro-horse-list',
          intro:
            '🐴 <strong>At Listesi</strong><br><br>Sol panelde tüm atların listesini görebilirsiniz. Her atın kondisyon durumunu ve rengini buradan takip edebilirsiniz.',
          position: 'right',
        },
        {
          element: '#intro-racing-track',
          intro:
            '🏁 <strong>Yarış Pisti</strong><br><br>Orta panelde yarış pistini görebilirsiniz. Atlar burada yarışır ve kırmızı çizgi finish çizgisidir. Atın burnu bu çizgiyi geçtiğinde finish olur.',
          position: 'left',
        },
        {
          element: '#intro-statistics',
          intro:
            '📊 <strong>Yarış Programı</strong><br><br>Sağ panelde yarış programını ve sonuçları görebilirsiniz. Her turun atları ve bitiş sıralaması burada görüntülenir.',
          position: 'left',
        },
        {
          element: '#intro-horse-click',
          intro:
            '👆 <strong>At Seçimi</strong><br><br>Sol paneldeki at listesinden, yarış pistindeki atlardan veya sağ paneldeki yarış programı içindeki turlardan bir ata tıkladığınızda, o at vurgulanır ve yarış pistinde takip edilebilir. Aynı ata tekrar tıklayarak vurgulamayı kaldırabilirsiniz.',
          position: 'right',
        },
      ],
      showProgress: true,
      showBullets: true,
      exitOnOverlayClick: true,
      exitOnEsc: true,
      nextLabel: 'Sonraki →',
      prevLabel: '← Önceki',
      skipLabel: 'Atla',
      doneLabel: '✓ Tamam',
    })
    intro.start()
  })
}

// Mobil tour
const startMobileTour = () => {
  nextTick(() => {
    const intro = introJs()
    intro.setOptions({
      steps: [
        {
          element: '#intro-header-buttons',
          intro:
            '🏠 <strong>Header Butonları</strong><br><br>Ana sayfaya dönmek için ev ikonu, yarışı başlatmak/durdurmak için play/pause butonu kullanabilirsiniz.',
          position: 'bottom',
        },
        {
          element: '#intro-mobile-lap-info',
          intro:
            '📋 <strong>Tur Bilgisi</strong><br><br>Bu göstergeye tıklayarak yarış programını ve tüm turları görebilirsiniz. Modal açılır ve detaylı bilgileri inceleyebilirsiniz.',
          position: 'bottom',
        },
        {
          element: '#intro-mobile-horse-indicator',
          intro:
            '🐴 <strong>Seçili At Göstergesi</strong><br><br>Bu göstergeye tıklayarak tüm atların listesini görebilirsiniz. Modal açılır ve atların kondisyon durumlarını takip edebilirsiniz.',
          position: 'bottom',
        },
        {
          element: '#intro-racing-track',
          intro:
            '🏁 <strong>Yarış Pisti</strong><br><br>Yarış pistini görebilirsiniz. Atlar burada yarışır ve kırmızı çizgi finish çizgisidir. Atın burnu bu çizgiyi geçtiğinde finish olur.',
          position: 'top',
        },
        {
          element: '#intro-mobile-horse-click',
          intro:
            '👆 <strong>At Seçimi</strong><br><br>Yarış pistindeki atlara tıklayarak veya seçili at göstergesinden modal açıp at listesinden bir ata tıklayarak, o atı vurgulayabilirsiniz. Vurgulanan at yarış pistinde takip edilebilir.',
          position: 'top',
        },
      ],
      showProgress: true,
      showBullets: true,
      exitOnOverlayClick: true,
      exitOnEsc: true,
      nextLabel: 'Sonraki →',
      prevLabel: '← Önceki',
      skipLabel: 'Atla',
      doneLabel: '✓ Tamam',
    })
    intro.start()
  })
}

// Intro.js tour başlatma
const startTour = () => {
  if (isMobile()) {
    startMobileTour()
  } else {
    startDesktopTour()
  }
}

onMounted(() => {
  // İlk kez yarış sayfasına girildiğinde tour'u başlat
  const hasSeenTour = localStorage.getItem('hasSeenRacingTour')
  if (!hasSeenTour) {
    // Biraz bekle ki component'ler render olsun
    setTimeout(() => {
      startTour()
      localStorage.setItem('hasSeenRacingTour', 'true')
    }, 500)
  }
})

const currentLap = computed(() => {
  const lap = horseRacingStore.race.program.laps?.[horseRacingStore.race.currentLap]
  return lap
    ? {
        name: lap.name,
        length: lap.length,
      }
    : null
})

const selectedHorse = computed(() => {
  if (!horseRacingStore.highlightedHorseId) return null
  return horseRacingStore.race.horseList.find(
    (horse) => horse.id === horseRacingStore.highlightedHorseId,
  )
})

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
  <div class="h-full w-full overflow-hidden flex flex-col">
    <div
      id="intro-mobile-lap-info"
      v-if="currentLap"
      class="lg:hidden flex items-center justify-between px-4 py-2 glass-panel-no-shadow rounded-lg mx-2 sm:mx-3 mt-2 sm:mt-3 mb-1 cursor-pointer hover:bg-white/10 transition-colors"
      @click="horseRacingStore.shouldOpenProgramModal = true"
    >
      <div class="text-white font-semibold text-sm sm:text-base">{{ currentLap.name }}</div>
      <div class="text-white font-semibold text-sm sm:text-base">{{ currentLap.length }}m</div>
    </div>

    <!-- Mobilde seçili at göstergesi -->
    <div
      id="intro-mobile-horse-indicator"
      class="lg:hidden flex items-center justify-between px-4 py-2 glass-panel-no-shadow rounded-lg mx-2 sm:mx-3 mb-1 cursor-pointer hover:bg-white/10 transition-colors"
      @click="horseRacingStore.shouldOpenHorseListModal = true"
    >
      <div v-if="selectedHorse" class="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        <div
          class="w-5 h-5 sm:w-6 sm:h-6 rounded-[2px] border border-gray-200 flex-shrink-0"
          :style="{ backgroundColor: selectedHorse.color }"
        ></div>
        <div
          class="font-medium text-sm sm:text-base truncate"
          :class="{
            'text-white': selectedHorse.condition > 10,
            'text-gray-400': selectedHorse.condition <= 10,
          }"
        >
          {{ selectedHorse.name }}
        </div>
      </div>
      <div v-else class="text-white/60 font-medium text-sm sm:text-base">Seçili at yok</div>

      <!-- Kondisyon göstergesi -->
      <div
        v-if="selectedHorse"
        class="flex items-center gap-1 sm:gap-1.5 relative group flex-shrink-0"
      >
        <!-- Kondisyon gövdesi -->
        <div class="flex gap-0.5 items-center">
          <div
            v-for="segment in 5"
            :key="segment"
            class="w-2.5 h-3 sm:w-3 sm:h-4 rounded transition-all duration-300"
            :style="{
              backgroundColor:
                segment <= getBatteryLevel(selectedHorse.condition)
                  ? getBatteryColor(selectedHorse.condition)
                  : '#e5e7eb',
            }"
          ></div>
        </div>
        <!-- Tooltip -->
        <div
          class="absolute right-0 top-full mt-1 px-2 py-1 glass-item text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-10 border border-white/20"
        >
          Kondisyon: {{ selectedHorse.condition }}
        </div>
      </div>
    </div>

    <div
      class="h-full grid grid-cols-1 lg:grid-cols-16 gap-2 sm:gap-3 lg:gap-4 px-2 pt-1 pb-2 sm:px-3 sm:pt-1 sm:pb-3 lg:p-4 auto-rows-fr flex-1 min-h-0"
    >
      <!-- HorseList - Sadece desktop'ta görünür, mobilde modal olarak açılacak -->
      <div
        id="intro-horse-list"
        class="hidden lg:block lg:col-span-3 h-full overflow-y-auto glass-panel rounded-2xl p-4 order-1"
      >
        <HorseList />
      </div>
      <!-- RacingTrack - Mobilde ortada, desktop'ta ortada -->
      <div
        id="intro-racing-track"
        class="lg:col-span-9 h-full min-h-[300px] lg:min-h-0 overflow-hidden glass-panel rounded-xl lg:rounded-2xl p-2 sm:p-3 lg:p-4 flex flex-col min-h-0 order-2 lg:order-2"
      >
        <RacingTrack />
      </div>
      <!-- Statistics - Sadece desktop'ta görünür, mobilde modal olarak açılacak -->
      <div
        id="intro-statistics"
        class="hidden lg:block lg:col-span-4 h-full overflow-y-auto glass-panel rounded-2xl p-4 order-3"
      >
        <RaceStatistics />
      </div>
    </div>
  </div>
</template>

<style scoped>
.glass-panel {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
}

.glass-panel-no-shadow {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: none;
}

.glass-item {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
}
</style>
