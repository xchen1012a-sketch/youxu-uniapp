<script lang="ts" setup>
import type { MailAccountPageReqVO } from '@/api/system/mail/account'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { formatDate, formatDateRange } from '@/utils/date'

const emit = defineEmits<{
  search: [data: MailAccountPageReqVO & { createTime?: string[] }]
  reset: []
}>()

const formData = reactive({
  mail: undefined as string | undefined,
  username: undefined as string | undefined,
  createTime: [undefined, undefined] as [number | undefined, number | undefined],
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.mail) {
    conditions.push(`邮箱:${formData.mail}`)
  }
  if (formData.username) {
    conditions.push(`用户名:${formData.username}`)
  }
  if (formData.createTime?.[0] && formData.createTime?.[1]) {
    conditions.push(`时间:${formatDate(formData.createTime[0])}~${formatDate(formData.createTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索邮箱账号'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    mail: formData.mail || undefined,
    username: formData.username || undefined,
    createTime: formatDateRange(formData.createTime),
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.mail = undefined
  formData.username = undefined
  formData.createTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索邮箱账号" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        邮箱
      </view>
      <wd-input
        v-model="formData.mail"
        placeholder="请输入邮箱"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        用户名
      </view>
      <wd-input
        v-model="formData.username"
        placeholder="请输入用户名"
        clearable
      />
    </view>
    <yx-search-date-range v-model="formData.createTime" label="创建时间" />
  </yx-filter-bar>
</template>
