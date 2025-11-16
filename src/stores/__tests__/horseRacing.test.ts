import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useHorseRacingStore } from '../horseRacing'
import type { Horse } from '@/types'
import { TOTAL_HORSES, HORSES_PER_LAP, TOTAL_LAPS, SPECIAL_CONDITIONS } from '@/constants'

describe('HorseRacing Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('Initialization', () => {
    it('should initialize with empty race state', () => {
      const store = useHorseRacingStore()
      // onMounted doesn't run in tests, so we need to manually initialize
      store.resetStore()
      expect(store.race.status).toBe('pending')
      expect(store.race.currentLap).toBe(0)
      expect(store.race.horseList.length).toBe(TOTAL_HORSES)
    })

    it('should generate unique horse list on initialization', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      const horseNames = store.race.horseList.map((h) => h.name)
      const uniqueNames = new Set(horseNames)
      expect(uniqueNames.size).toBe(TOTAL_HORSES)
    })

    it('should generate horses with unique colors', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      const horseColors = store.race.horseList.map((h) => h.color)
      const uniqueColors = new Set(horseColors)
      expect(uniqueColors.size).toBe(TOTAL_HORSES)
    })

    it('should include special condition horses', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      const specialConditionHorses = store.race.horseList.filter((h) =>
        SPECIAL_CONDITIONS.includes(h.condition as (typeof SPECIAL_CONDITIONS)[number]),
      )
      expect(specialConditionHorses.length).toBe(SPECIAL_CONDITIONS.length)
    })
  })

  describe('resetStore', () => {
    it('should reset race state', () => {
      const store = useHorseRacingStore()
      store.race.status = 'running'
      store.race.currentLap = 3
      store.highlightedHorseId = 'test-id'

      store.resetStore()

      expect(store.race.status).toBe('pending')
      expect(store.race.currentLap).toBe(0)
      expect(store.highlightedHorseId).toBeNull()
      expect(store.race.horseList.length).toBe(TOTAL_HORSES)
    })
  })

  describe('setHighlightedHorse', () => {
    it('should set highlighted horse', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      const horseId = store.race.horseList[0]?.id
      if (!horseId) throw new Error('No horse found')

      store.setHighlightedHorse(horseId)
      expect(store.highlightedHorseId).toBe(horseId)
    })

    it('should toggle highlighted horse when same id is set again', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      const horseId = store.race.horseList[0]?.id
      if (!horseId) throw new Error('No horse found')

      store.setHighlightedHorse(horseId)
      expect(store.highlightedHorseId).toBe(horseId)

      store.setHighlightedHorse(horseId)
      expect(store.highlightedHorseId).toBeNull()
    })

    it('should change highlighted horse when different id is set', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      const horseId1 = store.race.horseList[0]?.id
      const horseId2 = store.race.horseList[1]?.id
      if (!horseId1 || !horseId2) throw new Error('Horses not found')

      store.setHighlightedHorse(horseId1)
      expect(store.highlightedHorseId).toBe(horseId1)

      store.setHighlightedHorse(horseId2)
      expect(store.highlightedHorseId).toBe(horseId2)
    })
  })

  describe('generateProgram', () => {
    it('should generate program with correct number of laps', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      expect(store.race.program.laps.length).toBe(TOTAL_LAPS)
    })

    it('should generate laps with correct number of horses', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.race.program.laps.forEach((lap) => {
        expect(lap.horses.length).toBeLessThanOrEqual(HORSES_PER_LAP)
      })
    })

    it('should generate laps with only horses that have condition > 10', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.race.program.laps.forEach((lap) => {
        lap.horses.forEach((horse) => {
          expect(horse.condition).toBeGreaterThan(10)
        })
      })
    })
  })

  describe('startRace', () => {
    it('should set race status to running', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.startRace()
      expect(store.race.status).toBe('running')
    })

    it('should set current lap to 0', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.startRace()
      expect(store.race.currentLap).toBe(0)
    })

    it('should set first lap status to running', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.startRace()
      const firstLap = store.race.program.laps[0]
      expect(firstLap?.status).toBe('running')
    })

    it('should calculate horse times based on condition', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.startRace()
      const firstLap = store.race.program.laps[0]
      if (!firstLap) throw new Error('No lap found')

      firstLap.horses.forEach((horse) => {
        expect(horse.time).toBeGreaterThan(0)
        expect(typeof horse.time).toBe('number')
      })
    })
  })

  describe('pauseRace', () => {
    it('should set race status to paused', () => {
      const store = useHorseRacingStore()
      store.race.status = 'running'
      store.pauseRace()
      expect(store.race.status).toBe('paused')
    })
  })

  describe('resumeRace', () => {
    it('should set race status to running', () => {
      const store = useHorseRacingStore()
      store.race.status = 'paused'
      store.resumeRace()
      expect(store.race.status).toBe('running')
    })
  })

  describe('stopRace', () => {
    it('should set race status to finished', () => {
      const store = useHorseRacingStore()
      store.race.status = 'running'
      store.stopRace()
      expect(store.race.status).toBe('finished')
    })
  })

  describe('finishHorse', () => {
    it('should add horse to lap result', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.startRace()
      const firstLap = store.race.program.laps[0]
      if (!firstLap || firstLap.horses.length === 0) throw new Error('No horses in lap')

      const horseId = firstLap.horses[0]?.id
      if (!horseId) throw new Error('No horse found')

      const finishTime = Date.now() + 1000
      store.finishHorse(horseId, finishTime)

      expect(firstLap.result.length).toBe(1)
      expect(firstLap.result[0]?.id).toBe(horseId)
    })

    it('should not add duplicate horse to result', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.startRace()
      const firstLap = store.race.program.laps[0]
      if (!firstLap || firstLap.horses.length === 0) throw new Error('No horses in lap')

      const horseId = firstLap.horses[0]?.id
      if (!horseId) throw new Error('No horse found')

      const finishTime = Date.now() + 1000
      store.finishHorse(horseId, finishTime)
      store.finishHorse(horseId, finishTime + 1000)

      expect(firstLap.result.length).toBe(1)
    })

    it('should sort results by time', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.startRace()
      const firstLap = store.race.program.laps[0]
      if (!firstLap || firstLap.horses.length < 2) throw new Error('Not enough horses')

      const horse1Id = firstLap.horses[0]?.id
      const horse2Id = firstLap.horses[1]?.id
      if (!horse1Id || !horse2Id) throw new Error('Horses not found')

      const baseTime = Date.now()
      // Finish horse2 first (later time)
      store.finishHorse(horse2Id, baseTime + 2000)
      // Finish horse1 second (earlier time)
      store.finishHorse(horse1Id, baseTime + 1000)

      expect(firstLap.result.length).toBe(2)
      expect(firstLap.result[0]?.id).toBe(horse1Id)
      expect(firstLap.result[1]?.id).toBe(horse2Id)
    })

    it('should not finish horse if lap is not running', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      const firstLap = store.race.program.laps[0]
      if (!firstLap || firstLap.horses.length === 0) throw new Error('No horses in lap')

      firstLap.status = 'finished'
      const horseId = firstLap.horses[0]?.id
      if (!horseId) throw new Error('No horse found')

      const initialResultLength = firstLap.result.length
      store.finishHorse(horseId, Date.now())

      expect(firstLap.result.length).toBe(initialResultLength)
    })
  })

  describe('startNextLap', () => {
    it('should move to next lap when all horses finish', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.startRace()
      const firstLap = store.race.program.laps[0]
      if (!firstLap) throw new Error('No lap found')

      // Finish all horses in first lap
      const baseTime = Date.now()
      firstLap.horses.forEach((horse, index) => {
        store.finishHorse(horse.id, baseTime + index * 100)
      })

      expect(store.race.currentLap).toBe(1)
      expect(firstLap.status).toBe('finished')
    })

    it('should finish race when all laps are completed', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.startRace()

      // Complete all laps
      for (let lapIndex = 0; lapIndex < TOTAL_LAPS; lapIndex++) {
        const lap = store.race.program.laps[lapIndex]
        if (!lap) continue

        const baseTime = Date.now()
        lap.horses.forEach((horse, index) => {
          store.finishHorse(horse.id, baseTime + index * 100)
        })
      }

      expect(store.race.status).toBe('finished')
    })

    it('should decrease horse conditions after lap completion', () => {
      const store = useHorseRacingStore()
      store.resetStore()
      store.generateProgram()
      store.startRace()
      const firstLap = store.race.program.laps[0]
      if (!firstLap) throw new Error('No lap found')

      const initialConditions = store.race.horseList.map((h) => h.condition)

      // Finish all horses in first lap
      const baseTime = Date.now()
      firstLap.horses.forEach((horse, index) => {
        store.finishHorse(horse.id, baseTime + index * 100)
      })

      // Check that conditions decreased (at least some horses)
      const newConditions = store.race.horseList.map((h) => h.condition)
      const someDecreased = initialConditions.some(
        (initial, index) => newConditions[index] && newConditions[index]! < initial,
      )
      expect(someDecreased).toBe(true)
    })
  })

  describe('Modal state management', () => {
    it('should reset horse list modal', () => {
      const store = useHorseRacingStore()
      store.shouldOpenHorseListModal = true
      store.resetHorseListModal()
      expect(store.shouldOpenHorseListModal).toBe(false)
    })

    it('should reset program modal', () => {
      const store = useHorseRacingStore()
      store.shouldOpenProgramModal = true
      store.resetProgramModal()
      expect(store.shouldOpenProgramModal).toBe(false)
    })
  })
})

