<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useHorseRacingStore } from '@/stores/horseRacing'
import type { Horse } from '@/types'
import { FRAME_TIME_MS } from '@/constants'
import IconHorse from '../icons/IconHorse.vue'

const props = defineProps<{
  horse: Horse
}>()

const horseRacingStore = useHorseRacingStore()
const horseElement = ref<HTMLElement | null>(null)
const iconElement = ref<HTMLElement | null>(null)
const currentPosition = ref(0)
let animationFrameId: number | null = null
let wrapperWidth = 0
let horseIconWidth = 0
let pixelsPerFrame = 0
let hasFinished = false
let lastFrameTime = 0
let currentLapIndex = -1

const startAnimation = (timestamp: number = 0) => {
  if (animationFrameId !== null) return
  if (horseRacingStore.race.status !== 'running') return

  const animate = (currentTime: number) => {
    if (lastFrameTime === 0) {
      lastFrameTime = currentTime
    }

    const animCurrentLap = horseRacingStore.race.currentLap
    if (currentLapIndex !== -1 && currentLapIndex !== animCurrentLap) {
      animationFrameId = null
      lastFrameTime = 0
      hasFinished = false
      currentPosition.value = 0
      return
    }

    if (horseRacingStore.race.status !== 'running') {
      animationFrameId = null
      lastFrameTime = 0
      return
    }

    const deltaTime = currentTime - lastFrameTime
    lastFrameTime = currentTime
    const adjustedPixels = (pixelsPerFrame * deltaTime) / 16
    currentPosition.value += adjustedPixels

    const finishLine = wrapperWidth
    const maxPosition = wrapperWidth + (horseIconWidth || 50)

    if (currentLapIndex !== -1 && currentLapIndex !== animCurrentLap) {
      animationFrameId = null
      lastFrameTime = 0
      hasFinished = false
      currentPosition.value = 0
      return
    }

    const horseRightEdge = currentPosition.value + (horseIconWidth || 50)

    if (horseRightEdge >= finishLine && !hasFinished) {
      if (currentLapIndex !== animCurrentLap) {
        currentPosition.value = 0
        hasFinished = false
        return
      }

      hasFinished = true
      horseRacingStore.finishHorse(props.horse.id, Date.now())
    }

    if (currentPosition.value >= maxPosition) {
      animationFrameId = null
      lastFrameTime = 0
      currentPosition.value = maxPosition
      return
    }

    animationFrameId = requestAnimationFrame(animate)
  }

  lastFrameTime = timestamp || performance.now()
  animationFrameId = requestAnimationFrame(animate)
}

const stopAnimation = (resetFinished: boolean = false) => {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
  lastFrameTime = 0
  if (resetFinished) {
    hasFinished = false
  }
}

const calculateAnimation = async () => {
  await nextTick()

  const wrapper = horseElement.value?.closest('.horse-wrapper') as HTMLElement
  if (!wrapper) return

  wrapperWidth = wrapper.offsetWidth

  if (iconElement.value) {
    const componentInstance = iconElement.value as { $el?: HTMLElement }
    const iconEl = componentInstance.$el || (iconElement.value as HTMLElement)
    if (iconEl && 'offsetWidth' in iconEl) {
      horseIconWidth = iconEl.offsetWidth
    }
  }

  if (!horseIconWidth && horseElement.value) {
    const firstChild = horseElement.value.firstElementChild as HTMLElement
    if (firstChild?.offsetWidth) {
      horseIconWidth = firstChild.offsetWidth
    }
  }

  const currentLap = horseRacingStore.race.program.laps?.[horseRacingStore.race.currentLap]
  if (!currentLap) return

  const lapHorse = currentLap.horses.find((h) => h.id === props.horse.id)
  if (!lapHorse) return

  const totalTimeMs = (currentLap.length / lapHorse.condition) * 1000
  const distanceToFinish = Math.max(0, wrapperWidth - horseIconWidth)
  const timePerPixel = distanceToFinish > 0 ? totalTimeMs / distanceToFinish : 0
  pixelsPerFrame = FRAME_TIME_MS / timePerPixel
}

onMounted(async () => {
  await calculateAnimation()

  const resetAnimationState = () => {
    stopAnimation(true)
    currentPosition.value = 0
    hasFinished = false
    horseIconWidth = 0
    currentLapIndex = -1
    pixelsPerFrame = 0
    lastFrameTime = 0
  }

  watch(
    [() => horseRacingStore.race.status, () => horseRacingStore.race.currentLap],
    async ([status, currentLap], [, oldLap]) => {
      if (oldLap !== undefined && oldLap !== currentLap) {
        resetAnimationState()
      }

      if (status === 'running') {
        const currentLapData = horseRacingStore.race.program.laps?.[currentLap]
        if (currentLapData?.horses.some((h) => h.id === props.horse.id)) {
          if (animationFrameId === null || currentLapIndex !== currentLap) {
            if (currentLapIndex !== currentLap && currentLapIndex !== -1) {
              resetAnimationState()
              currentLapIndex = currentLap
              await calculateAnimation()
              startAnimation()
            } else {
              if (currentLapIndex === -1) {
                currentLapIndex = currentLap
              }
              if (pixelsPerFrame === 0) {
                await calculateAnimation()
              }
              startAnimation()
            }
          }
        } else {
          resetAnimationState()
        }
      } else if (status === 'paused') {
        stopAnimation()
        pixelsPerFrame = 0
        lastFrameTime = 0
      } else if (status === 'finished') {
        resetAnimationState()
      }
    },
    { immediate: true },
  )
})

onUnmounted(() => {
  stopAnimation()
})
</script>

<template>
  <div
    ref="horseElement"
    :id="
      horseRacingStore.race.horseList.findIndex((h) => h.id === horse.id) === 0
        ? 'intro-mobile-horse-click'
        : undefined
    "
    class="relative will-change-transform"
    :style="{ transform: `translate3d(${currentPosition}px, 0, 0)` }"
    @click="horseRacingStore.setHighlightedHorse(horse.id)"
  >
    <IconHorse
      ref="iconElement"
      class="w-12 h-12 sm:w-16 sm:h-16 lg:w-18 lg:h-18 scale-x-[-1] cursor-pointer"
      :style="{ fill: horse.color, stroke: horse.color }"
    />
  </div>
</template>
