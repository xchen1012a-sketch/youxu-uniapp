<script setup lang="ts">
import type { PageState } from '@/utils/view-state'

defineProps<{ state: PageState }>()
const emit = defineEmits<{ retry: [], back: [] }>()
</script>

<template>
  <yx-state v-if="state === 'loading'" loading title="正在加载" />
  <yx-state v-else-if="state === 'forbidden'" title="暂无查看权限" message="如需访问，请联系管理员" action="返回" @action="emit('back')" />
  <yx-state v-else-if="state === 'missing'" title="记录不存在或已删除" action="返回" @action="emit('back')" />
  <yx-state v-else-if="state === 'failed'" title="加载失败" action="重新加载" @action="emit('retry')" />
</template>
