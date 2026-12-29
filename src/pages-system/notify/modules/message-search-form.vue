<script lang="ts" setup>
import type { NotifyMessagePageReqVO } from '@/api/system/notify/message'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'
import { formatDate, formatDateRange } from '@/utils/date'

const emit = defineEmits<{
  search: [data: NotifyMessagePageReqVO]
  reset: []
}>()

const formData = reactive({
  userId: undefined as number | undefined,
  userType: undefined as number | undefined,
  templateCode: undefined as string | undefined,
  templateType: undefined as number | undefined,
  createTime: [undefined, undefined] as [number | undefined, number | undefined],
}) // 搜索表单数据

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.userId) {
    conditions.push(`用户:${formData.userId}`)
  }
  if (formData.userType !== undefined) {
    conditions.push(`类型:${getDictLabel(DICT_TYPE.USER_TYPE, formData.userType)}`)
  }
  if (formData.templateCode) {
    conditions.push(`编码:${formData.templateCode}`)
  }
  if (formData.templateType !== undefined) {
    conditions.push(`模版:${getDictLabel(DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE, formData.templateType)}`)
  }
  if (formData.createTime?.[0] && formData.createTime?.[1]) {
    conditions.push(`时间:${formatDate(formData.createTime[0])}~${formatDate(formData.createTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索站内信消息'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    userId: formData.userId || undefined,
    userType: formData.userType,
    templateCode: formData.templateCode || undefined,
    templateType: formData.templateType,
    createTime: formatDateRange(formData.createTime),
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.userId = undefined
  formData.userType = undefined
  formData.templateCode = undefined
  formData.templateType = undefined
  formData.createTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索站内信消息" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        用户编号
      </view>
      <wd-input
        v-model="formData.userId"
        placeholder="请输入用户编号"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.userType" label="用户类型" :dict-type="DICT_TYPE.USER_TYPE" all-option />
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        模板编码
      </view>
      <wd-input
        v-model="formData.templateCode"
        placeholder="请输入模板编码"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.templateType" label="模版类型" :dict-type="DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE" all-option />
    <yx-search-date-range v-model="formData.createTime" label="创建时间" />
  </yx-filter-bar>
</template>
