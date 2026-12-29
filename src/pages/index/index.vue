<script lang="ts" setup>
import { menuLayout } from './index'
import MenuSection from './components/menu-section.vue'
import MenuBoard from './components/menu-board.vue'
import UserHeader from './components/user-header.vue'
import WorkspaceSheet from './components/workspace-sheet.vue'

defineOptions({ name: 'Home' })
const sheet = ref<InstanceType<typeof WorkspaceSheet>>()
definePage({ type: 'home', style: { navigationStyle: 'custom' } })
const modern = computed(() => menuLayout.value === 'grid' || menuLayout.value === 'list')
</script>

<template>
  <yx-page hero tab :paging="!modern">
    <UserHeader @search="sheet?.open('search')" />
    <MenuBoard v-if="modern" @edit="sheet?.open('favorites')" @catalog="sheet?.open('catalog', $event)" />
    <MenuSection v-else class="min-h-0 flex-1" />
    <WorkspaceSheet ref="sheet" />
  </yx-page>
</template>
