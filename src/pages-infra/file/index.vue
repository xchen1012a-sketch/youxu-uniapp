<script setup lang="ts">
import { useAccess } from '@/hooks/useAccess'
import ConfigList from './modules/config-list.vue'
import FileList from './modules/file-list.vue'

definePage({ style: { navigationStyle: 'custom' } })

const { hasAccessByCodes } = useAccess()
const tabs = computed(() => [
  { key: 'file', label: '文件列表', permission: 'infra:file:query' },
  { key: 'config', label: '文件配置', permission: 'infra:file-config:query' },
].filter(tab => hasAccessByCodes([tab.permission])))
const selected = ref('file')
const active = computed(() => Math.max(0, tabs.value.findIndex(tab => tab.key === selected.value)))
const current = computed(() => tabs.value[active.value])
function select(index: number) {
  if (tabs.value[index]) selected.value = tabs.value[index].key
}
</script>

<template>
  <yx-page :title="current?.label || '文件列表'" paging>
    <template #right>
      <view v-if="tabs.length > 1" class="yx-link px-24rpx" @click="select(1 - active)">
        <wd-icon :name="active === 0 ? 'settings' : 'folder'" size="40rpx" />
      </view>
    </template>
    <FileList v-if="current?.key === 'file'" class="min-h-0 flex-1" />
    <ConfigList v-else-if="current?.key === 'config'" class="min-h-0 flex-1" />
    <yx-state v-else title="暂无访问权限" message="请联系管理员分配权限" icon="lock" />
  </yx-page>
</template>
