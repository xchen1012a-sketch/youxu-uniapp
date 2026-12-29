<script lang="ts" setup>
import type { SocialClientPageReqVO } from '@/api/system/social/client'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'

const emit = defineEmits<{
  search: [data: SocialClientPageReqVO]
  reset: []
}>()

const formData = reactive({
  name: undefined as string | undefined,
  clientId: undefined as string | undefined,
  socialType: undefined as number | undefined,
  userType: undefined as number | undefined,
  status: undefined as number | undefined,
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.name) {
    conditions.push(`应用名:${formData.name}`)
  }
  if (formData.clientId) {
    conditions.push(`应用编号:${formData.clientId}`)
  }
  if (formData.socialType !== undefined) {
    conditions.push(`平台:${getDictLabel(DICT_TYPE.SYSTEM_SOCIAL_TYPE, formData.socialType)}`)
  }
  if (formData.userType !== undefined) {
    conditions.push(`类型:${getDictLabel(DICT_TYPE.USER_TYPE, formData.userType)}`)
  }
  if (formData.status !== undefined) {
    conditions.push(`状态:${getDictLabel(DICT_TYPE.COMMON_STATUS, formData.status)}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索三方应用'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    name: formData.name || undefined,
    clientId: formData.clientId || undefined,
    socialType: formData.socialType,
    userType: formData.userType,
    status: formData.status,
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.name = undefined
  formData.clientId = undefined
  formData.socialType = undefined
  formData.userType = undefined
  formData.status = undefined
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索三方应用" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        应用名
      </view>
      <wd-input
        v-model="formData.name"
        placeholder="请输入应用名"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        应用编号
      </view>
      <wd-input
        v-model="formData.clientId"
        placeholder="请输入应用编号"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.socialType" label="三方平台" :dict-type="DICT_TYPE.SYSTEM_SOCIAL_TYPE" all-option />
    <yx-search-picker v-model="formData.userType" label="用户类型" :dict-type="DICT_TYPE.USER_TYPE" all-option />
    <yx-search-picker v-model="formData.status" label="状态" :dict-type="DICT_TYPE.COMMON_STATUS" all-option />
  </yx-filter-bar>
</template>
