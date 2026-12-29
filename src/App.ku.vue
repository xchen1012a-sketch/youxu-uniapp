<script setup lang="ts">
import { ref } from 'vue'

import { useThemeStore } from '@/store'
import { useWorkspaceStore } from '@/store/workspace'
import { useInboxStore } from '@/store/inbox'
import FgTabbar from '@/tabbar/index.vue'

import { isPageTabbar, tabbarStore } from './tabbar/store'
import { currRoute } from './utils'

const themeStore = useThemeStore()
const inbox = useInboxStore()
const workspace = useWorkspaceStore()

const isCurrentPageTabbar = ref(true)

onShow(() => {
  tabbarStore.syncCurIdxByCurrentPageAsync()
  const { path } = currRoute()
  // “蜡笔小开心”提到本地是 '/pages/index/index'，线上是 '/' 导致线上 tabbar 不见了
  // 所以这里需要判断一下，如果是 '/' 就当做首页，也要显示 tabbar
  if (path === '/') {
    isCurrentPageTabbar.value = true
  } else {
    isCurrentPageTabbar.value = isPageTabbar(path)
  }
  if (isCurrentPageTabbar.value) {
    void inbox.refresh()
    void workspace.sync()
  }
})
</script>

<template>
  <wd-config-provider :custom-style="themeStore.style" :theme-vars="themeStore.themeVars" :theme="themeStore.theme">
    <KuRootView />

    <FgTabbar v-if="isCurrentPageTabbar" />
    <wd-toast />
    <wd-dialog />
  </wd-config-provider>
</template>
