<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { getModuleDefaultPath, modules } from '../router/modules'
</script>

<template>
  <div class="page">
    <section class="page-header">
      <p class="ui-eyebrow">Vue 3 · Vite · TypeScript</p>
      <h1 class="ui-page-title">把想法，变成可交互的页面</h1>
      <p class="ui-lead">从首页选择你想查看的示例，所有页面都支持浏览器前进与后退。</p>
    </section>

    <section class="page-grid" aria-label="模块列表">
      <RouterLink
        v-for="module in modules"
        :key="module.key"
        class="ui-card"
        :to="getModuleDefaultPath(module)"
      >
        <span class="ui-icon-tile" aria-hidden="true">{{ module.icon }}</span>
        <div class="ui-card__body">
          <h2 class="ui-card__title">{{ module.title }}</h2>
          <p class="ui-card__desc">{{ module.description }}</p>
        </div>
        <span class="ui-card__meta">{{ module.links.length }} 个页面</span>
        <span class="ui-card__arrow" aria-hidden="true">→</span>
      </RouterLink>

      <RouterLink class="ui-card" to="/about">
        <span class="ui-icon-tile" aria-hidden="true">i</span>
        <div class="ui-card__body">
          <h2 class="ui-card__title">项目说明</h2>
          <p class="ui-card__desc">了解模块结构、路由配置与新增模块方式。</p>
        </div>
        <span class="ui-card__arrow" aria-hidden="true">→</span>
      </RouterLink>
    </section>
  </div>
</template>
