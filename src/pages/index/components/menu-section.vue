<script lang="ts" setup>
import { menuLayout, useWorkspaceMenus } from '../index'
import MenuLayoutAccordion from './menu-layout-accordion.vue'
import MenuLayoutSection from './menu-layout-section.vue'
import MenuLayoutSidebar from './menu-layout-sidebar.vue'
import MenuLayoutTabs from './menu-layout-tabs.vue'

defineOptions({
  name: 'MenuSection',
})

const { groups: menuGroups, favorites: favoriteMenuItems, recents: recentMenuItems } = useWorkspaceMenus()
const currentLayout = menuLayout
</script>

<template>
  <!-- 小程序组件宿主节点不参与父级 flex，需逐层用 flex-1 / h-full 传递高度，scroll-view 才能独立滚动 -->
  <view class="h-full min-h-0 flex flex-col">
    <!-- 根据布局开关渲染对应外壳，四种布局共用同一份菜单数据 -->
    <MenuLayoutSection
      v-if="currentLayout === 'section'"
      class="min-h-0 flex-1"
      :groups="menuGroups"
      :favorites="favoriteMenuItems"
      :recents="recentMenuItems"
    />
    <MenuLayoutAccordion
      v-else-if="currentLayout === 'accordion'"
      class="min-h-0 flex-1"
      :groups="menuGroups"
      :favorites="favoriteMenuItems"
      :recents="recentMenuItems"
    />
    <MenuLayoutTabs
      v-else-if="currentLayout === 'tabs'"
      class="min-h-0 flex-1"
      :groups="menuGroups"
      :favorites="favoriteMenuItems"
      :recents="recentMenuItems"
    />
    <MenuLayoutSidebar
      v-else
      class="min-h-0 flex-1"
      :groups="menuGroups"
      :favorites="favoriteMenuItems"
      :recents="recentMenuItems"
    />
  </view>
</template>
