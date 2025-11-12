<template>
  <div class="h-full w-full bg-gradient-to-br from-gray-50 to-gray-100 text-slate-600 transition-colors dark:from-gray-900 dark:to-gray-800 dark:text-slate-300">
    <div class="flex h-screen flex-col">
      <!-- 顶部导航栏 -->
      <header class="border-b border-gray-200 bg-white/80 backdrop-blur-sm px-8 py-4 shadow-sm dark:border-gray-700 dark:bg-gray-800/80">
        <div class="mx-auto flex max-w-7xl items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-md">
              <UIcon name="i-heroicons-academic-cap" class="h-5 w-5" />
            </div>
            <h1 class="text-xl font-bold text-gray-800 dark:text-gray-100">课程编辑器</h1>
          </div>
          <div class="flex items-center space-x-4">
            <NuxtLink
              to="/"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-all hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-100"
            >
              <UIcon name="i-heroicons-arrow-left" class="h-4 w-4" />
              返回首页
            </NuxtLink>
            <UserMenu />
          </div>
        </div>
      </header>

      <!-- 主内容区 -->
      <div class="flex flex-1 overflow-hidden">
        <!-- 侧边栏 -->
        <aside class="w-72 border-r border-gray-200 bg-white/50 backdrop-blur-sm p-6 dark:border-gray-700 dark:bg-gray-900/50">
          <nav class="space-y-2">
            <NuxtLink
              to="/editor/course-packs"
              class="group flex items-center space-x-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 hover:translate-x-1 hover:bg-gray-100 dark:hover:bg-gray-800"
              :class="{
                'bg-gradient-to-r from-primary-50 to-primary-100 text-primary-700 shadow-sm dark:from-primary-900/30 dark:to-primary-800/30 dark:text-primary-400': $route.path === '/editor' || $route.path.startsWith('/editor/course-packs')
              }"
            >
              <UIcon name="i-heroicons-book-open" class="h-5 w-5" />
              <span>我的课程包</span>
            </NuxtLink>
          </nav>
        </aside>

        <!-- 页面内容 -->
        <main class="flex-1 overflow-auto p-8">
          <div class="mx-auto max-w-7xl">
            <NuxtPage />
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";

const $route = useRoute();
</script>
