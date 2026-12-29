<script lang="ts" setup>
import type { CodegenTablePageReqVO } from '@/api/infra/codegen'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { formatDate, formatDateRange } from '@/utils/date'

const emit = defineEmits<{
  search: [data: CodegenTablePageReqVO]
  reset: []
}>()

const formData = reactive({
  tableName: undefined as string | undefined,
  tableComment: undefined as string | undefined,
  createTime: [undefined, undefined] as [number | undefined, number | undefined],
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.tableName) {
    conditions.push(`表名:${formData.tableName}`)
  }
  if (formData.tableComment) {
    conditions.push(`描述:${formData.tableComment}`)
  }
  if (formData.createTime?.[0] && formData.createTime?.[1]) {
    conditions.push(`时间:${formatDate(formData.createTime[0])}~${formatDate(formData.createTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索代码生成'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    tableName: formData.tableName || undefined,
    tableComment: formData.tableComment || undefined,
    createTime: formatDateRange(formData.createTime),
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.tableName = undefined
  formData.tableComment = undefined
  formData.createTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索代码生成" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        表名称
      </view>
      <wd-input
        v-model="formData.tableName"
        placeholder="请输入表名称"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        表描述
      </view>
      <wd-input
        v-model="formData.tableComment"
        placeholder="请输入表描述"
        clearable
      />
    </view>
    <yx-search-date-range v-model="formData.createTime" label="创建时间" />
  </yx-filter-bar>
</template>
