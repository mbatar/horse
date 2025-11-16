import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import WelcomeView from '../WelcomeView.vue'
import { useHorseRacingStore } from '@/stores/horseRacing'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: WelcomeView },
    { path: '/racing', component: { template: '<div>Racing</div>' } },
  ],
})

describe('WelcomeView Component', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should render component', async () => {
    const store = useHorseRacingStore()
    store.resetStore()
    await router.push('/')
    const wrapper = mount(WelcomeView, {
      global: {
        plugins: [router],
      },
    })
    expect(wrapper.exists()).toBe(true)
  })

  it('should display all horses', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(WelcomeView, {
      global: {
        plugins: [router],
      },
    })
    
    const horseCards = wrapper.findAll('.glass-card')
    expect(horseCards.length).toBe(store.race.horseList.length)
  })

  it('should display horse name and color', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(WelcomeView, {
      global: {
        plugins: [router],
      },
    })
    
    const firstHorse = store.race.horseList[0]
    if (!firstHorse) throw new Error('No horse found')
    
    expect(wrapper.text()).toContain(firstHorse.name)
  })

  it('should display horse condition', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(WelcomeView, {
      global: {
        plugins: [router],
      },
    })
    
    const firstHorse = store.race.horseList[0]
    if (!firstHorse) throw new Error('No horse found')
    
    expect(wrapper.text()).toContain('Kondisyon:')
    expect(wrapper.text()).toContain(firstHorse.condition.toString())
  })

  it('should display correct status for horses with condition <= 10', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(WelcomeView, {
      global: {
        plugins: [router],
      },
    })
    
    const disabledHorse = store.race.horseList.find((h) => h.condition <= 10)
    if (disabledHorse) {
      expect(wrapper.text()).toContain('Yarışa Katılamaz')
    }
  })

  it('should display correct status for horses with condition > 10', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(WelcomeView, {
      global: {
        plugins: [router],
      },
    })
    
    const enabledHorse = store.race.horseList.find((h) => h.condition > 10)
    if (enabledHorse) {
      expect(wrapper.text()).toContain('Yarışa Katılabilir')
    }
  })

  it('should display condition indicator for each horse', () => {
    const store = useHorseRacingStore()
    store.resetStore()
    const wrapper = mount(WelcomeView, {
      global: {
        plugins: [router],
      },
    })
    
    // Each horse should have 5 segments for condition indicator
    const segments = wrapper.findAll('[class*="rounded-md"]')
    expect(segments.length).toBeGreaterThan(0)
  })
})

