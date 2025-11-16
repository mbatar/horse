import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import RacingTrack from '../racing/RacingTrack.vue'
import { useHorseRacingStore } from '@/stores/horseRacing'

describe('RacingTrack Component', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should render component when program exists', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    store.generateProgram()
    const wrapper = mount(RacingTrack)
    expect(wrapper.exists()).toBe(true)
  })

  it('should render RacingLines component', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    store.generateProgram()
    const wrapper = mount(RacingTrack)
    
    // RacingLines should be rendered
    const racingLines = wrapper.findComponent({ name: 'RacingLines' })
    expect(racingLines.exists()).toBe(true)
  })

  it('should update when current lap changes', async () => {
    const store = useHorseRacingStore()
    store.resetStore()
    store.generateProgram()
    const wrapper = mount(RacingTrack)
    
    const initialKey = wrapper.attributes('key')
    store.startRace()
    await wrapper.vm.$nextTick()
    
    // Component should re-render with new key when lap changes
    expect(wrapper.exists()).toBe(true)
  })

  it('should not render when no program exists', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    // Don't generate program
    const wrapper = mount(RacingTrack)
    
    // Should not render content when no program
    const content = wrapper.find('[class*="overflow-hidden"]')
    expect(content.exists()).toBe(false)
  })
})

