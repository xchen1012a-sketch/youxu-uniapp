<script lang="ts" setup>
import type { DictTypePageReqVO } from '@/api/system/dict/type'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'
import { formatDate, formatDateRange } from '@/utils/date'

const emit = defineEmits<{
  search: [data: DictTypePageReqVO]
  reset: []
}>()

const formData = reactive({
  name: undefined as string | undefined,
  type: undefined as string | undefined,
  status: undefined as number | undefined,
  createTime: [undefined, undefined] as [number | undefined, number | undefined],
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.name) {
    conditions.push(`名称:${formData.name}`)
  }
  if (formData.type) {
    conditions.push(`类型:${formData.type}`)
  }
  if (formData.status !== undefined) {
    conditions.push(`状态:${getDictLabel(DICT_TYPE.COMMON_STATUS, formData.status)}`)
  }
  if (formData.createTime?.[0] && formData.createTime?.[1]) {
    conditions.push(`时间:${formatDate(formData.createTime[0])}~${formatDate(formData.createTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索字典类型'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    name: formData.name || undefined,
    type: formData.type || undefined,
    status: formData.status,
    createTime: formatDateRange(formData.createTime),
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.name = undefined
  formData.type = undefined
  formData.status = undefined
  formData.createTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索字典类型" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        字典名称
      </view>
      <wd-input
        v-model="formData.name"
        placeholder="请输入字典名称"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        字典类型
      </view>
      <wd-input
        v-model="formData.type"
        placeholder="请输入字典类型"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.status" label="状态" :dict-type="DICT_TYPE.COMMON_STATUS" all-option />
    <yx-search-date-range v-model="formData.createTime" label="创建时间" />
  </yx-filter-bar>
</template>
