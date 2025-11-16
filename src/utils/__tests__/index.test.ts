import { describe, it, expect, vi, beforeEach } from 'vitest'
import { shuffleArray, getRandomElement, getRandomNumber } from '../index'

describe('Utils', () => {
  describe('shuffleArray', () => {
    it('should return an array with the same length', () => {
      const array = [1, 2, 3, 4, 5]
      const shuffled = shuffleArray(array)
      expect(shuffled.length).toBe(array.length)
    })

    it('should contain all original elements', () => {
      const array = [1, 2, 3, 4, 5]
      const shuffled = shuffleArray(array)
      array.forEach((item) => {
        expect(shuffled).toContain(item)
      })
    })

    it('should not mutate the original array', () => {
      const array = [1, 2, 3, 4, 5]
      const originalArray = [...array]
      shuffleArray(array)
      expect(array).toEqual(originalArray)
    })

    it('should handle empty array', () => {
      const array: number[] = []
      const shuffled = shuffleArray(array)
      expect(shuffled).toEqual([])
    })

    it('should handle single element array', () => {
      const array = [1]
      const shuffled = shuffleArray(array)
      expect(shuffled).toEqual([1])
    })

    it('should handle array with duplicate values', () => {
      const array = [1, 1, 2, 2, 3]
      const shuffled = shuffleArray(array)
      expect(shuffled.length).toBe(array.length)
      expect(shuffled.filter((x) => x === 1).length).toBe(2)
      expect(shuffled.filter((x) => x === 2).length).toBe(2)
      expect(shuffled.filter((x) => x === 3).length).toBe(1)
    })

    it('should work with different types', () => {
      const stringArray = ['a', 'b', 'c']
      const shuffledStrings = shuffleArray(stringArray)
      expect(shuffledStrings.length).toBe(3)
      stringArray.forEach((item) => {
        expect(shuffledStrings).toContain(item)
      })

      const objectArray = [{ id: 1 }, { id: 2 }, { id: 3 }]
      const shuffledObjects = shuffleArray(objectArray)
      expect(shuffledObjects.length).toBe(3)
    })
  })

  describe('getRandomElement', () => {
    it('should return undefined for empty array', () => {
      const result = getRandomElement([])
      expect(result).toBeUndefined()
    })

    it('should return an element from the array', () => {
      const array = [1, 2, 3, 4, 5]
      const result = getRandomElement(array)
      expect(array).toContain(result)
    })

    it('should return the only element from single element array', () => {
      const array = [42]
      const result = getRandomElement(array)
      expect(result).toBe(42)
    })

    it('should work with different types', () => {
      const stringArray = ['a', 'b', 'c']
      const result = getRandomElement(stringArray)
      expect(stringArray).toContain(result)

      const objectArray = [{ id: 1 }, { id: 2 }]
      const result2 = getRandomElement(objectArray)
      expect(objectArray).toContain(result2)
    })
  })

  describe('getRandomNumber', () => {
    beforeEach(() => {
      vi.spyOn(Math, 'random')
    })

    it('should return a number within the range', () => {
      const min = 1
      const max = 10
      for (let i = 0; i < 100; i++) {
        const result = getRandomNumber(min, max)
        expect(result).toBeGreaterThanOrEqual(min)
        expect(result).toBeLessThanOrEqual(max)
      }
    })

    it('should handle same min and max', () => {
      const result = getRandomNumber(5, 5)
      expect(result).toBe(5)
    })

    it('should handle negative numbers', () => {
      const min = -10
      const max = -1
      for (let i = 0; i < 100; i++) {
        const result = getRandomNumber(min, max)
        expect(result).toBeGreaterThanOrEqual(min)
        expect(result).toBeLessThanOrEqual(max)
      }
    })

    it('should handle large ranges', () => {
      const min = 0
      const max = 1000
      for (let i = 0; i < 100; i++) {
        const result = getRandomNumber(min, max)
        expect(result).toBeGreaterThanOrEqual(min)
        expect(result).toBeLessThanOrEqual(max)
      }
    })

    it('should be inclusive on both ends', () => {
      const min = 1
      const max = 2
      const results = new Set<number>()
      // Run many times to increase chance of hitting both values
      for (let i = 0; i < 1000; i++) {
        results.add(getRandomNumber(min, max))
      }
      expect(results.has(1)).toBe(true)
      expect(results.has(2)).toBe(true)
    })
  })
})

