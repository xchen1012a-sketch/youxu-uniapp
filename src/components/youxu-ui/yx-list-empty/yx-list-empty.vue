<script setup lang="ts">
import { navigateBackPlus } from '@/utils'

const props = withDefaults(defineProps<{
  filtered: boolean
  failed?: boolean
  forbidden?: boolean
  empty?: string
  icon?: string
  customBack?: boolean
}>(), { empty: '暂无数据' })
const emit = defineEmits<{ retry: [], reset: [], back: [] }>()
function back() {
  if (props.customBack) emit('back')
  else navigateBackPlus()
}
</script>

<template>
  <yx-state v-if="forbidden" title="暂无查看权限" message="如需访问，请联系管理员" action="返回" @action="back" />
  <yx-state v-else-if="failed" title="加载失败" action="重新加载" @action="emit('retry')" />
  <yx-state v-else-if="filtered" title="没有匹配的结果" icon="search-line" message="换个关键词试试" action="清除筛选" @action="emit('reset')" />
  <yx-state v-else :icon="icon" :title="empty" message="新的记录会显示在这里" action="返回" @action="back" />
</template>
