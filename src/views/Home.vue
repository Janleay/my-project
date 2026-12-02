<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="page">
    <section class="page-header">
      <p class="ui-eyebrow">Vue 3 · Vite · TypeScript</p>
      <h1 class="ui-page-title">把想法，变成可交互的页面</h1>
      <p class="ui-lead">从首页选择你想查看的示例，所有页面都支持浏览器前进与后退。</p>
    </section>

    <section class="page-grid" aria-label="页面入口">
      <RouterLink class="ui-card" to="/threejs">
        <span class="ui-icon-tile" aria-hidden="true">3D</span>
        <div class="ui-card__body">
          <h2 class="ui-card__title">Three.js 三维场景</h2>
          <p class="ui-card__desc">旋转的立方体、灯光与动画，支持窗口尺寸自适应。</p>
        </div>
        <span class="ui-card__arrow" aria-hidden="true">→</span>
      </RouterLink>

      <RouterLink class="ui-card" to="/about">
        <span class="ui-icon-tile" aria-hidden="true">i</span>
        <div class="ui-card__body">
          <h2 class="ui-card__title">项目说明</h2>
          <p class="ui-card__desc">了解当前路由结构、页面组织与返回逻辑。</p>
        </div>
        <span class="ui-card__arrow" aria-hidden="true">→</span>
      </RouterLink>
    </section>
  </div>
</template>
