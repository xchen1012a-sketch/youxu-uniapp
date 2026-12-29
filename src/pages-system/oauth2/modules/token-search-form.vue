<script lang="ts" setup>
import type { OAuth2AccessTokenPageReqVO } from '@/api/system/oauth2/token'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'

const emit = defineEmits<{
  search: [data: OAuth2AccessTokenPageReqVO]
  reset: []
}>()

const formData = reactive({
  userId: undefined as number | undefined,
  userType: undefined as number | undefined,
  clientId: undefined as string | undefined,
}) // 搜索表单数据

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.userId) {
    conditions.push(`用户编号:${formData.userId}`)
  }
  if (formData.userType !== undefined) {
    conditions.push(`类型:${getDictLabel(DICT_TYPE.USER_TYPE, formData.userType)}`)
  }
  if (formData.clientId) {
    conditions.push(`应用:${formData.clientId}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索令牌'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    userId: formData.userId || undefined,
    userType: formData.userType,
    clientId: formData.clientId || undefined,
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.userId = undefined
  formData.userType = undefined
  formData.clientId = undefined
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索令牌" :placeholder="placeholder"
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
        客户端编号
      </view>
      <wd-input
        v-model="formData.clientId"
        placeholder="请输入客户端编号"
        clearable
      />
    </view>
  </yx-filter-bar>
</template>
