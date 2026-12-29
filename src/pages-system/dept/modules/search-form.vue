<script lang="ts" setup>
import type { DeptListReqVO } from '@/api/system/dept'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'

const emit = defineEmits<{
  search: [data: DeptListReqVO]
  reset: []
}>()

const formData = reactive<DeptListReqVO>({
  name: undefined,
  status: undefined,
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.name) {
    conditions.push(`名称:${formData.name}`)
  }
  if (formData.status !== undefined) {
    conditions.push(`状态:${getDictLabel(DICT_TYPE.COMMON_STATUS, formData.status)}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索部门'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', { ...formData })
}

/** 重置搜索条件 */
function handleReset() {
  formData.name = undefined
  formData.status = undefined
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索部门" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        部门名称
      </view>
      <wd-input
        v-model="formData.name"
        placeholder="请输入部门名称"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.status" label="状态" :dict-type="DICT_TYPE.COMMON_STATUS" all-option />
  </yx-filter-bar>
</template>
