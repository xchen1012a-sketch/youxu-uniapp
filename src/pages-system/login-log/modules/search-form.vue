<script lang="ts" setup>
import type { LoginLogPageReqVO } from '@/api/system/login-log'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { formatDate, formatDateRange } from '@/utils/date'

const emit = defineEmits<{
  search: [data: LoginLogPageReqVO]
  reset: []
}>()

const formData = reactive({
  username: undefined as string | undefined,
  userIp: undefined as string | undefined,
  createTime: [undefined, undefined] as [number | undefined, number | undefined],
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.username) {
    conditions.push(`用户名称:${formData.username}`)
  }
  if (formData.userIp) {
    conditions.push(`登录地址:${formData.userIp}`)
  }
  if (formData.createTime?.[0] && formData.createTime?.[1]) {
    conditions.push(`${formatDate(formData.createTime[0])}~${formatDate(formData.createTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索登录日志'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    username: formData.username,
    userIp: formData.userIp,
    createTime: formatDateRange(formData.createTime),
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.username = undefined
  formData.userIp = undefined
  formData.createTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索登录日志" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        用户名称
      </view>
      <wd-input
        v-model="formData.username"
        placeholder="请输入用户名称"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        登录地址
      </view>
      <wd-input
        v-model="formData.userIp"
        placeholder="请输入登录地址"
        clearable
      />
    </view>
    <yx-search-date-range v-model="formData.createTime" label="登录时间" />
  </yx-filter-bar>
</template>
