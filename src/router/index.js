import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/flow'
  },
  {
    path: '/signup',
    name: 'SignUp',
    component: () => import('../pages/SignUp.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../pages/Login.vue')
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../pages/Home.vue')
  },
  {
    path: '/protocol',
    name: 'Protocol',
    component: () => import('../pages/Protocol.vue')
  },
  {
    path: '/products',
    name: 'Products',
    component: () => import('../pages/Products.vue')
  },
  {
    path: '/myskin',
    name: 'MySkin',
    component: () => import('../pages/MySkin.vue')
  },
  {
    path: '/account',
    name: 'Account',
    component: () => import('../pages/Account.vue')
  },
  {
    path: '/goals',
    redirect: '/flow'
  },
  {
    path: '/flow',
    name: 'Flow',
    component: () => import('../pages/Flow.vue')
  },
  {
    path: '/audit',
    name: 'Audit',
    component: () => import('../pages/Audit.vue')
  },
  {
    path: '/plan',
    name: 'Plan',
    component: () => import('../pages/Plan.vue')
  },
  {
    path: '/plandetail',
    name: 'PlanDetail',
    component: () => import('../pages/PlanDetail.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
