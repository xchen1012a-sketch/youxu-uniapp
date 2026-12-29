<script lang="ts" setup>
import type { JobLogPageReqVO } from '@/api/infra/job-log'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive, watch } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'
import { formatDate, formatDateRange } from '@/utils/date'

const props = defineProps<{
  jobId?: number
}>()

const emit = defineEmits<{
  search: [data: JobLogPageReqVO]
  reset: []
}>()

const formData = reactive({
  jobId: undefined as number | undefined,
  handlerName: undefined as string | undefined,
  status: undefined as number | undefined,
  beginTime: [undefined, undefined] as [number | undefined, number | undefined],
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.jobId) {
    conditions.push(`任务编号:${formData.jobId}`)
  }
  if (formData.handlerName) {
    conditions.push(`处理器:${formData.handlerName}`)
  }
  if (formData.status !== undefined) {
    conditions.push(`状态:${getDictLabel(DICT_TYPE.INFRA_JOB_LOG_STATUS, formData.status)}`)
  }
  if (formData.beginTime?.[0] && formData.beginTime?.[1]) {
    conditions.push(`时间:${formatDate(formData.beginTime[0])}~${formatDate(formData.beginTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索调度日志'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  const range = formatDateRange(formData.beginTime)
  emit('search', {
    jobId: formData.jobId || undefined,
    handlerName: formData.handlerName || undefined,
    status: formData.status,
    beginTime: range?.[0],
    endTime: range?.[1],
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.jobId = undefined
  formData.handlerName = undefined
  formData.status = undefined
  formData.beginTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}

watch(
  () => props.jobId,
  (val) => {
    formData.jobId = val
  },
  { immediate: true },
)
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索调度日志" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        任务编号
      </view>
      <wd-input
        v-model="formData.jobId"
        placeholder="请输入任务编号"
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
    <yx-search-picker v-model="formData.status" label="执行状态" :dict-type="DICT_TYPE.INFRA_JOB_LOG_STATUS" all-option />
    <yx-search-date-range v-model="formData.beginTime" label="开始时间" />
  </yx-filter-bar>
</template>
