import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import ModuleLayout from '../views/ModuleLayout.vue'
import { getModuleDefaultPath, modules } from './modules'

const moduleRoutes: RouteRecordRaw[] = modules.map((item) => ({
  path: item.path,
  component: ModuleLayout,
  meta: { title: item.title, moduleKey: item.key },
  children: [
    {
      path: '',
      redirect: getModuleDefaultPath(item),
    },
    ...item.links.map((link) => ({
      path: link.path,
      name: link.name,
      component: link.component,
      meta: {
        title: `${item.title} · ${link.title}`,
        moduleKey: item.key,
        linkTitle: link.title,
      },
    })),
  ],
}))

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/Home.vue'),
    meta: { title: '首页' },
  },
  ...moduleRoutes,
  {
    path: '/about',
    name: 'about',
    component: () => import('../views/About.vue'),
    meta: { title: '项目说明' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : ''
  document.title = title ? `${title} - Vue Playground` : 'Vue Playground'
})

export default router
