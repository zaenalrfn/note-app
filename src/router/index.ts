import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import SplashView from '../views/SplashView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'splash_view',
      component: SplashView,
    },
    {
      path: '/home',
      name: 'home_view',
      component: HomeView,
    },
    {
      path: '/tambah',
      name: 'tambah_view',
      component: () => import('../views/TambahView.vue'),
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/ProfileView.vue')
    }
  ],
})

export default router
