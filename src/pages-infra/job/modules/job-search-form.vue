<script lang="ts" setup>
import type { JobPageReqVO } from '@/api/infra/job'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'

const emit = defineEmits<{
  search: [data: JobPageReqVO]
  reset: []
}>()

const formData = reactive({
  name: undefined as string | undefined,
  handlerName: undefined as string | undefined,
  status: undefined as number | undefined,
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.name) {
    conditions.push(`任务名称:${formData.name}`)
  }
  if (formData.handlerName) {
    conditions.push(`处理器:${formData.handlerName}`)
  }
  if (formData.status !== undefined) {
    conditions.push(`状态:${getDictLabel(DICT_TYPE.INFRA_JOB_STATUS, formData.status)}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索定时任务'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    name: formData.name || undefined,
    handlerName: formData.handlerName || undefined,
    status: formData.status,
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.name = undefined
  formData.handlerName = undefined
  formData.status = undefined
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索定时任务" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        任务名称
      </view>
      <wd-input
        v-model="formData.name"
        placeholder="请输入任务名称"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        处理器名称
      </view>
      <wd-input
        v-model="formData.handlerName"
        placeholder="请输入处理器名称"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.status" label="任务状态" :dict-type="DICT_TYPE.INFRA_JOB_STATUS" all-option />
  </yx-filter-bar>
</template>
