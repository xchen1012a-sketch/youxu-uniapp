<script lang="ts" setup>
import type { NoticePageReqVO } from '@/api/system/notice'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'

const emit = defineEmits<{
  search: [data: NoticePageReqVO]
  reset: []
}>()

const formData = reactive<NoticePageReqVO>({
  title: undefined,
  status: undefined,
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.title) {
    conditions.push(`公告标题:${formData.title}`)
  }
  if (formData.status !== undefined) {
    conditions.push(`公告状态:${getDictLabel(DICT_TYPE.COMMON_STATUS, formData.status)}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索通知公告'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', { ...formData })
}

/** 重置搜索条件 */
function handleReset() {
  formData.title = undefined
  formData.status = undefined
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索通知公告" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        公告标题
      </view>
      <wd-input
        v-model="formData.title"
        placeholder="请输入公告标题"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.status" label="公告状态" :dict-type="DICT_TYPE.COMMON_STATUS" all-option />
  </yx-filter-bar>
</template>
