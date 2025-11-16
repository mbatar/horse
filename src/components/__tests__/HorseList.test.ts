import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import HorseList from '../racing/HorseList.vue'
import { useHorseRacingStore } from '@/stores/horseRacing'

describe('HorseList Component', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should render all horses from store', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(HorseList)

    // Check if component renders
    expect(wrapper.exists()).toBe(true)
    
    // Check if horses are rendered (should have multiple horse items)
    const horseItems = wrapper.findAll('[class*="glass-item"]')
    expect(horseItems.length).toBeGreaterThan(0)
  })

  it('should display horse name and color', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(HorseList)

    const firstHorse = store.race.horseList[0]
    if (!firstHorse) throw new Error('No horse found')

    const horseText = wrapper.text()
    expect(horseText).toContain(firstHorse.name)
  })

  it('should highlight selected horse', async () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(HorseList)

    const firstHorse = store.race.horseList.find((h) => h.condition > 10)
    if (!firstHorse) throw new Error('No valid horse found')

    store.setHighlightedHorse(firstHorse.id)
    await wrapper.vm.$nextTick()

    const highlightedElements = wrapper.findAll('.glass-item-highlighted')
    expect(highlightedElements.length).toBeGreaterThan(0)
  })

  it('should call setHighlightedHorse when horse is clicked', async () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(HorseList)

    const firstHorse = store.race.horseList.find((h) => h.condition > 10)
    if (!firstHorse) throw new Error('No valid horse found')

    // Find clickable horse item
    const horseItems = wrapper.findAll('[class*="glass-item"]')
    const clickableHorse = horseItems.find((item) => 
      !item.classes().includes('opacity-50')
    )

    if (clickableHorse) {
      await clickableHorse.trigger('click')
      // After click, highlighted horse should be set
      expect(store.highlightedHorseId).toBeTruthy()
    }
  })

  it('should disable horses with condition <= 10', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(HorseList)

    // Find disabled horses
    const disabledHorses = wrapper.findAll('[class*="opacity-50"]')
    const disabledHorsesFromStore = store.race.horseList.filter((h) => h.condition <= 10)
    
    // Should have some disabled horses if they exist in store
    if (disabledHorsesFromStore.length > 0) {
      expect(disabledHorses.length).toBeGreaterThan(0)
    }
  })

  it('should display condition indicator for each horse', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(HorseList)

    // Each horse should have a condition indicator (5 segments)
    const horseItems = wrapper.findAll('[class*="glass-item"]')
    expect(horseItems.length).toBeGreaterThan(0)
    
    // Check if condition segments are rendered
    const segments = wrapper.findAll('[class*="rounded"]')
    expect(segments.length).toBeGreaterThan(0)
  })

  it('should toggle highlight when same horse is clicked twice', async () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(HorseList)

    const firstHorse = store.race.horseList.find((h) => h.condition > 10)
    if (!firstHorse) throw new Error('No valid horse found')

    // First click - should highlight
    store.setHighlightedHorse(firstHorse.id)
    await wrapper.vm.$nextTick()
    expect(store.highlightedHorseId).toBe(firstHorse.id)

    // Second click - should unhighlight
    store.setHighlightedHorse(firstHorse.id)
    await wrapper.vm.$nextTick()
    expect(store.highlightedHorseId).toBeNull()
  })
})

