<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { modules } from '../router/modules'

const route = useRoute()
const moduleTitle = computed(() => {
  const key = route.meta.moduleKey
  return modules.find((item) => item.key === key)?.title ?? '模块'
})
const pageTitle = computed(() => (route.meta.linkTitle as string | undefined) ?? '页面')
</script>

<template>
  <div class="module-placeholder">
    <span class="ui-icon-tile" aria-hidden="true">?</span>
    <h1 class="ui-page-title ui-page-title--small">{{ moduleTitle }}</h1>
    <p class="ui-lead">
      「{{ pageTitle }}」尚未接入。可以在
      <code class="ui-code">src/router/modules.ts</code>
      中新增链接，并指向你的真实页面。
    </p>
    <RouterLink class="ui-link" to="/">← 返回模块列表</RouterLink>
  </div>
</template>
