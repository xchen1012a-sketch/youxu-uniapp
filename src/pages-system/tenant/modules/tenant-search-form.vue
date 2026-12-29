<script lang="ts" setup>
import type { TenantPageReqVO } from '@/api/system/tenant'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'
import { formatDate, formatDateRange } from '@/utils/date'

const emit = defineEmits<{
  search: [data: TenantPageReqVO]
  reset: []
}>()

const formData = reactive({
  name: undefined as string | undefined,
  contactName: undefined as string | undefined,
  contactMobile: undefined as string | undefined,
  status: undefined as number | undefined,
  createTime: [undefined, undefined] as [number | undefined, number | undefined],
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.name) {
    conditions.push(`租户名:${formData.name}`)
  }
  if (formData.contactName) {
    conditions.push(`联系人:${formData.contactName}`)
  }
  if (formData.contactMobile) {
    conditions.push(`手机:${formData.contactMobile}`)
  }
  if (formData.status !== undefined) {
    conditions.push(`状态:${getDictLabel(DICT_TYPE.COMMON_STATUS, formData.status)}`)
  }
  if (formData.createTime?.[0] && formData.createTime?.[1]) {
    conditions.push(`时间:${formatDate(formData.createTime[0])}~${formatDate(formData.createTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索租户'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    name: formData.name || undefined,
    contactName: formData.contactName || undefined,
    contactMobile: formData.contactMobile || undefined,
    status: formData.status,
    createTime: formatDateRange(formData.createTime),
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.name = undefined
  formData.contactName = undefined
  formData.contactMobile = undefined
  formData.status = undefined
  formData.createTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索租户" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        租户名
      </view>
      <wd-input
        v-model="formData.name"
        placeholder="请输入租户名"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        联系人
      </view>
      <wd-input
        v-model="formData.contactName"
        placeholder="请输入联系人"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        联系手机
      </view>
      <wd-input
        v-model="formData.contactMobile"
        placeholder="请输入联系手机"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.status" label="状态" :dict-type="DICT_TYPE.COMMON_STATUS" all-option />
    <yx-search-date-range v-model="formData.createTime" label="创建时间" />
  </yx-filter-bar>
</template>
