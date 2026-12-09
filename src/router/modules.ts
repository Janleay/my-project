import type { RouteRecordRaw } from 'vue-router'

type RouteComponentField = NonNullable<Extract<RouteRecordRaw, { component: unknown }>['component']>

const pageLoaders = {
  ...import.meta.glob('../views/threejs/*.vue'),
  ...import.meta.glob('../views/webgl/*.vue'),
  ...import.meta.glob('../views/ModulePlaceholder.vue'),
}

function loadPage(path: string): RouteComponentField {
  const loader = pageLoaders[path]
  if (!loader) {
    throw new Error(`页面不存在: ${path}`)
  }
  return loader as unknown as RouteComponentField
}

export interface ModuleLink {
  name: string
  title: string
  path: string
  description: string
  component: RouteComponentField
}

export interface ModuleItem {
  key: string
  title: string
  description: string
  icon: string
  path: string
  links: ModuleLink[]
}

export const modules: ModuleItem[] = [
  {
    key: 'threejs',
    title: 'Three.js',
    description: 'Threejs 三维场景实验，包含基础场景、多物体与可交互魔方。',
    icon: '3D',
    path: '/threejs',
    links: [
      {
        name: 'threejs-basic',
        title: '基础场景',
        path: 'basic',
        description: '旋转立方体与灯光',
        component: loadPage('../views/threejs/BasicScene.vue'),
      },
      {
        name: 'threejs-grid',
        title: '物体网格',
        path: 'grid',
        description: '多个几何体与动画',
        component: loadPage('../views/threejs/GridScene.vue'),
      },
      {
        name: 'threejs-rubiks',
        title: '魔方',
        path: 'rubiks',
        description: '可拖拽观察、可点击转层的 3×3 魔方',
        component: loadPage('../views/threejs/RubiksCube.vue'),
      },
      {
        name: 'threejs-glsl',
        title: '着色器',
        path: 'glsl',
        description: '使用 GLSL 着色器实现的 3D 效果',
        component: loadPage('../views/threejs/GlslScene.vue'),
      }
    ],
  },
  {
    key: 'webgl',
    title: 'WebGL',
    description: 'WebGL 三维场景实验',
    icon: 'CE',
    path: '/webgl',
    links: [
      {
        name: 'webgl',
        title: '基础点',
        path: 'webgl',
        description: '使用webgl绘制基础点',
        component: loadPage('../views/webgl/Scene.vue'),
      },
      {
        name: 'webgl-sample1',
        title: 'webgl样例1',
        path: 'webgl-1',
        description: '使用webgl绘制样例1',
        component: loadPage('../views/webgl/Sample1.vue'),
      },
      {
        name: 'webgl-sample2',
        title: 'webgl样例2',
        path: 'webgl-2',
        description: '使用webgl绘制样例2',
        component: loadPage('../views/webgl/Sample2.vue')
      },
      {
        name: 'webgl-sample3',
        title: 'webgl样例3',
        path: 'webgl-3',
        description: '使用webgl绘制样例3',
        component: loadPage('../views/webgl/Sample3.vue')
      }
    ],
  },
  {
    key: 'cesium',
    title: 'Cesium',
    description: '三维地球与地理可视化模块。',
    icon: 'CE',
    path: '/cesium',
    links: [
      {
        name: 'cesium-overview',
        title: '场景概览',
        path: 'overview',
        description: '待接入 Cesium SDK',
        component: loadPage('../views/ModulePlaceholder.vue'),
      },
    ],
  },
  {
    key: 'arcgis',
    title: 'ArcGIS',
    description: '二维地图与空间分析模块。',
    icon: 'AG',
    path: '/arcgis',
    links: [
      {
        name: 'arcgis-overview',
        title: '地图概览',
        path: 'overview',
        description: '待接入 ArcGIS SDK',
        component: loadPage('../views/ModulePlaceholder.vue'),
      },
    ],
  },
]

export function getModuleDefaultPath(module: ModuleItem): string {
  const first = module.links[0]
  return first ? `${module.path}/${first.path}` : module.path
}
