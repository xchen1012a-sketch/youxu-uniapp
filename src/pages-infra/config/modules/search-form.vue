<script lang="ts" setup>
import type { ConfigPageReqVO } from '@/api/infra/config'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'
import { formatDate, formatDateRange } from '@/utils/date'

const emit = defineEmits<{
  search: [data: ConfigPageReqVO]
  reset: []
}>()

const formData = reactive({
  name: undefined as string | undefined,
  key: undefined as string | undefined,
  type: undefined as number | undefined,
  createTime: [undefined, undefined] as [number | undefined, number | undefined],
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.name) {
    conditions.push(`名称:${formData.name}`)
  }
  if (formData.key) {
    conditions.push(`键名:${formData.key}`)
  }
  if (formData.type !== undefined) {
    conditions.push(`类型:${getDictLabel(DICT_TYPE.INFRA_CONFIG_TYPE, formData.type)}`)
  }
  if (formData.createTime?.[0] && formData.createTime?.[1]) {
    conditions.push(`时间:${formatDate(formData.createTime[0])}~${formatDate(formData.createTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索参数配置'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    name: formData.name || undefined,
    key: formData.key || undefined,
    type: formData.type,
    createTime: formatDateRange(formData.createTime),
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.name = undefined
  formData.key = undefined
  formData.type = undefined
  formData.createTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索参数配置" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        参数名称
      </view>
      <wd-input
        v-model="formData.name"
        placeholder="请输入参数名称"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        参数键名
      </view>
      <wd-input
        v-model="formData.key"
        placeholder="请输入参数键名"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.type" label="系统内置" :dict-type="DICT_TYPE.INFRA_CONFIG_TYPE" all-option />
    <yx-search-date-range v-model="formData.createTime" label="创建时间" />
  </yx-filter-bar>
</template>
