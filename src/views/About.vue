<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="page page--narrow">
    <header class="page-header page-header--left">
      <p class="ui-eyebrow">About</p>
      <h1 class="ui-page-title ui-page-title--small">项目说明</h1>
      <p class="ui-lead">这个示例使用 Vue Router 管理页面导航，点击首页卡片即可进入对应页面。</p>
    </header>

    <section class="ui-surface">
      <h2 class="ui-surface__title">路由结构</h2>
      <ul class="ui-surface__list">
        <li><code class="ui-code">/</code> 首页，提供页面入口按钮</li>
        <li><code class="ui-code">/threejs</code> Three.js 三维场景</li>
        <li><code class="ui-code">/about</code> 当前说明页</li>
      </ul>
    </section>

    <section class="ui-surface">
      <h2 class="ui-surface__title">返回方式</h2>
      <p class="ui-surface__body">可以点击顶部导航栏的「返回」按钮，也可以直接使用浏览器的后退按钮回到上一个页面。</p>
    </section>

    <RouterLink class="ui-link" to="/">← 回到首页</RouterLink>
  </div>
</template>
