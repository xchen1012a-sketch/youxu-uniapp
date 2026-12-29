<script lang="ts" setup>
import type { FilePageReqVO } from '@/api/infra/file'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { formatDate, formatDateRange } from '@/utils/date'

const emit = defineEmits<{
  search: [data: FilePageReqVO]
  reset: []
}>()

const formData = reactive({
  path: undefined as string | undefined,
  type: undefined as string | undefined,
  createTime: [undefined, undefined] as [number | undefined, number | undefined],
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.path) {
    conditions.push(`路径:${formData.path}`)
  }
  if (formData.type) {
    conditions.push(`类型:${formData.type}`)
  }
  if (formData.createTime?.[0] && formData.createTime?.[1]) {
    conditions.push(`时间:${formatDate(formData.createTime[0])}~${formatDate(formData.createTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索文件'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    path: formData.path || undefined,
    type: formData.type || undefined,
    createTime: formatDateRange(formData.createTime),
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.path = undefined
  formData.type = undefined
  formData.createTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索文件" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        文件路径
      </view>
      <wd-input
        v-model="formData.path"
        placeholder="请输入文件路径"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        文件类型
      </view>
      <wd-input
        v-model="formData.type"
        placeholder="请输入文件类型"
        clearable
      />
    </view>
    <yx-search-date-range v-model="formData.createTime" label="创建时间" />
  </yx-filter-bar>
</template>
