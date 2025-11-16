import { createRouter, createWebHistory } from 'vue-router'
import WelcomeView from '../views/WelcomeView.vue'
import RacingView from '../views/RacingView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'welcome',
      component: WelcomeView,
    },
    {
      path: '/racing',
      name: 'racing',
      component: RacingView,
    },
  ],
})

router.beforeEach((to, from, next) => {
  if (!from.name && to.path !== '/') {
    next('/')
  } else {
    next()
  }
})

export default router
