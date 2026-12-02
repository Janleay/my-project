<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { getModuleDefaultPath, modules } from './router/modules'

const route = useRoute()
const router = useRouter()
const isHome = computed(() => route.name === 'home')

const goBack = () => {
  router.back()
}
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <RouterLink class="ui-brand" to="/">
        <span class="ui-brand__mark" aria-hidden="true">V</span>
        <span>Vue Playground</span>
      </RouterLink>

      <nav class="app-nav" aria-label="主导航">
        <RouterLink class="ui-nav-link" to="/">首页</RouterLink>
        <RouterLink
          v-for="module in modules"
          :key="module.key"
          class="ui-nav-link"
          :to="getModuleDefaultPath(module)"
        >
          {{ module.title }}
        </RouterLink>
        <RouterLink class="ui-nav-link" to="/about">关于</RouterLink>
        <button v-if="!isHome" class="ui-button ui-button--ghost" type="button" @click="goBack">
          ← 返回
        </button>
      </nav>
    </header>

    <main class="app-main">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>
