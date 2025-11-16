import { onMounted, reactive, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Horse, Lap, Program, Race } from '@/types'
import {
  HORSE_NAMES,
  LAP_LENGTHS,
  HORSE_COLORS,
  SPECIAL_CONDITIONS,
  MIN_CONDITION,
  MAX_CONDITION,
  HORSES_PER_LAP,
  TOTAL_LAPS,
  TOTAL_HORSES,
} from '@/constants'

export const useHorseRacingStore = defineStore('horseRacing', () => {
  const race = reactive<Race>({
    name: '',
    currentLap: 0,
    program: {} as Program,
    horseList: [],
    status: 'pending',
  })

  const highlightedHorseId = ref<string | null>(null)
  const shouldOpenHorseListModal = ref(false)
  const shouldOpenProgramModal = ref(false)

  const setHighlightedHorse = (horseId: string | null) => {
    if (highlightedHorseId.value === horseId) {
      highlightedHorseId.value = null
    } else {
      highlightedHorseId.value = horseId
    }
  }

  const resetHorseListModal = () => {
    shouldOpenHorseListModal.value = false
  }

  const resetProgramModal = () => {
    shouldOpenProgramModal.value = false
  }

  const generateRandomUniqueHorseList = () => {
    const uniqueHorseList: Horse[] = []

    for (let i = 0; i < SPECIAL_CONDITIONS.length; i++) {
      const availableNames = HORSE_NAMES.filter((n) => !uniqueHorseList.some((h) => h.name === n))
      const availableColors = HORSE_COLORS.filter(
        (c) => !uniqueHorseList.some((h) => h.color === c),
      )
      const name = availableNames[Math.floor(Math.random() * availableNames.length)] || ''
      const color = availableColors[Math.floor(Math.random() * availableColors.length)] || ''
      const condition = SPECIAL_CONDITIONS[i]
      if (!condition) continue

      const horse: Horse = {
        id: name,
        name,
        color,
        condition,
        position: 0,
        time: 0,
      }
      uniqueHorseList.push(horse)
    }

    for (let i = SPECIAL_CONDITIONS.length; i < TOTAL_HORSES; i++) {
      const availableNames = HORSE_NAMES.filter((n) => !uniqueHorseList.some((h) => h.name === n))
      const availableColors = HORSE_COLORS.filter(
        (c) => !uniqueHorseList.some((h) => h.color === c),
      )
      const name = availableNames[Math.floor(Math.random() * availableNames.length)] || ''
      const color = availableColors[Math.floor(Math.random() * availableColors.length)] || ''
      const condition =
        Math.floor(Math.random() * (MAX_CONDITION - MIN_CONDITION + 1)) + MIN_CONDITION
      const horse: Horse = {
        id: name,
        name,
        color,
        condition,
        position: 0,
        time: 0,
      }
      uniqueHorseList.push(horse)
    }

    for (let i = uniqueHorseList.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const temp = uniqueHorseList[i]
      const swapTarget = uniqueHorseList[j]
      if (temp && swapTarget) {
        uniqueHorseList[i] = swapTarget
        uniqueHorseList[j] = temp
      }
    }

    return uniqueHorseList
  }

  const selectRandomHorsesForLap = (lapIndex: number): Horse[] => {
    const horses: Horse[] = []
    const lapLength = LAP_LENGTHS[lapIndex] || 0

    const availableHorses = race.horseList.filter((h) => h.condition > 10)
    const horsesToSelect = [...availableHorses]

    for (let i = 0; i < HORSES_PER_LAP && horsesToSelect.length > 0; i++) {
      const randomIndex = Math.floor(Math.random() * horsesToSelect.length)
      const selectedHorse = horsesToSelect[randomIndex]

      if (!selectedHorse) continue

      const mainHorse = race.horseList.find((h) => h.id === selectedHorse.id)
      const currentCondition = mainHorse?.condition ?? selectedHorse.condition

      const horse: Horse = {
        id: selectedHorse.id,
        name: selectedHorse.name,
        color: selectedHorse.color,
        condition: currentCondition,
        time: Math.floor(lapLength / currentCondition),
        position: i + 1,
      }
      horses.push(horse)
      horsesToSelect.splice(randomIndex, 1)
    }

    return horses
  }

  const generateLap = () => {
    const laps: Lap[] = []
    for (let i = 0; i < TOTAL_LAPS; i++) {
      const horses = selectRandomHorsesForLap(i)

      const length = LAP_LENGTHS[i]
      if (!length) continue

      const lap: Lap = {
        id: Math.random().toString(36).substring(2, 15),
        length,
        name: `Tur ${i + 1}`,
        horses,
        result: [],
        status: 'pending',
      }
      laps.push(lap)
    }
    return laps
  }

  const generateProgram = () => {
    race.program.laps = generateLap()
  }

  const lapStartTimes = ref<Map<number, number>>(new Map())

  const startRace = () => {
    race.status = 'running'
    race.currentLap = 0
    const currentLap = race.program.laps?.[race.currentLap]
    if (currentLap) {
      const lapLength = currentLap.length

      currentLap.horses.forEach((lapHorse) => {
        const mainHorse = race.horseList.find((h) => h.id === lapHorse.id)
        if (mainHorse) {
          lapHorse.condition = mainHorse.condition
          lapHorse.time = Math.floor(lapLength / mainHorse.condition)
        }
      })

      currentLap.horses.sort((a, b) => a.position - b.position)
      currentLap.horses.forEach((horse, index) => {
        horse.position = index + 1
      })

      lapStartTimes.value.set(race.currentLap, Date.now())
      currentLap.status = 'running'
    }
  }
  const pauseRace = () => (race.status = 'paused')
  const resumeRace = () => (race.status = 'running')
  const stopRace = () => (race.status = 'finished')

  const decreaseHorseConditions = () => {
    race.horseList.forEach((horse) => {
      const decreaseAmount = Math.floor(Math.random() * 3) + 1
      horse.condition = Math.max(1, horse.condition - decreaseAmount)
    })
  }

  const startNextLap = () => {
    const previousLapIndex = race.currentLap
    const nextLapIndex = previousLapIndex + 1
    const nextLap = race.program.laps?.[nextLapIndex]

    if (nextLap) {
      const previousLap = race.program.laps?.[previousLapIndex]
      if (previousLap) {
        previousLap.status = 'finished'
      }

      race.currentLap = nextLapIndex
      const lapLength = nextLap.length

      nextLap.horses.forEach((lapHorse) => {
        const mainHorse = race.horseList.find((h) => h.id === lapHorse.id)
        if (mainHorse) {
          lapHorse.condition = mainHorse.condition
          lapHorse.time = Math.floor(lapLength / mainHorse.condition)
        }
      })

      nextLap.horses.forEach((horse, index) => {
        horse.position = index + 1
      })

      nextLap.horses.sort((a, b) => a.position - b.position)
      nextLap.result = []
      lapStartTimes.value.set(nextLapIndex, Date.now())
      nextLap.status = 'running'
    } else {
      race.status = 'finished'
    }
  }

  const finishHorse = (horseId: string, finishTime: number) => {
    const lapIndexAtCall = race.currentLap
    const currentLap = race.program.laps?.[lapIndexAtCall]

    if (!currentLap || currentLap.status !== 'running' || race.currentLap !== lapIndexAtCall) {
      return
    }

    const horse = currentLap.horses.find((h) => h.id === horseId)
    if (!horse) {
      return
    }

    if (currentLap.result.some((h) => h.id === horseId)) {
      return
    }

    if (race.currentLap !== lapIndexAtCall) {
      return
    }

    const startTime = lapStartTimes.value.get(lapIndexAtCall) ?? Date.now()
    const elapsedTime = (finishTime - startTime) / 1000

    const finishedHorse: Horse = {
      id: horse.id,
      name: horse.name,
      color: horse.color,
      condition: horse.condition,
      time: elapsedTime,
      position: 0,
    }

    let insertIndex = currentLap.result.length
    for (let i = 0; i < currentLap.result.length; i++) {
      const resultHorse = currentLap.result[i]
      if (resultHorse && elapsedTime < resultHorse.time) {
        insertIndex = i
        break
      }
    }

    if (race.currentLap !== lapIndexAtCall || currentLap.status !== 'running') {
      return
    }

    currentLap.result.splice(insertIndex, 0, finishedHorse)
    currentLap.result.forEach((h, index) => {
      h.position = index + 1
    })

    const allHorsesFinished = currentLap.result.length === currentLap.horses.length
    const stillSameLap = race.currentLap === lapIndexAtCall && currentLap.status === 'running'

    if (allHorsesFinished && stillSameLap) {
      currentLap.status = 'finished'
      decreaseHorseConditions()
      startNextLap()
    }
  }

  const resetStore = () => {
    race.horseList = []
    race.program = {} as Program
    race.currentLap = 0
    race.status = 'pending'
    lapStartTimes.value.clear()
    highlightedHorseId.value = null
    race.horseList.push(...generateRandomUniqueHorseList())
  }

  onMounted(() => {
    if (race.horseList.length === 0) {
      race.horseList.push(...generateRandomUniqueHorseList())
    }
  })

  return {
    race,
    generateProgram,
    startRace,
    pauseRace,
    resumeRace,
    stopRace,
    finishHorse,
    highlightedHorseId,
    setHighlightedHorse,
    resetStore,
    shouldOpenHorseListModal,
    resetHorseListModal,
    shouldOpenProgramModal,
    resetProgramModal,
  }
})
