<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { modules } from '../router/modules'

const route = useRoute()

const currentModule = computed(() => {
  const key = route.meta.moduleKey
  return modules.find((item) => item.key === key) ?? null
})

const links = computed(() => currentModule.value?.links ?? [])

const isActive = (path: string) => route.path.endsWith(`/${path}`)
</script>

<template>
  <div class="module-shell">
    <aside class="module-sidebar">
      <div class="module-sidebar__header">
        <span class="ui-icon-tile" aria-hidden="true">{{ currentModule?.icon }}</span>
        <div>
          <p class="module-sidebar__eyebrow">Module</p>
          <h2 class="module-sidebar__title">{{ currentModule?.title }}</h2>
        </div>
      </div>

      <p class="module-sidebar__desc">{{ currentModule?.description }}</p>

      <nav class="module-nav" aria-label="模块页面">
        <RouterLink
          v-for="link in links"
          :key="link.name"
          class="module-link"
          :class="{ 'module-link--active': isActive(link.path) }"
          :to="`${currentModule?.path}/${link.path}`"
        >
          <span class="module-link__title">{{ link.title }}</span>
          <span class="module-link__desc">{{ link.description }}</span>
        </RouterLink>
      </nav>

      <RouterLink class="ui-link module-sidebar__back" to="/">← 返回模块列表</RouterLink>
    </aside>

    <section class="module-content">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </section>
  </div>
</template>
