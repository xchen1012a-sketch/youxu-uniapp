<script lang="ts" setup>
import type { SocialUserPageReqVO } from '@/api/system/social/user'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'
import { formatDate, formatDateRange } from '@/utils/date'

const emit = defineEmits<{
  search: [data: SocialUserPageReqVO]
  reset: []
}>()

const formData = reactive({
  type: undefined as number | undefined,
  nickname: undefined as string | undefined,
  openid: undefined as string | undefined,
  createTime: [undefined, undefined] as [number | undefined, number | undefined],
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.type !== undefined) {
    conditions.push(`平台:${getDictLabel(DICT_TYPE.SYSTEM_SOCIAL_TYPE, formData.type)}`)
  }
  if (formData.nickname) {
    conditions.push(`昵称:${formData.nickname}`)
  }
  if (formData.openid) {
    conditions.push(`openid:${formData.openid}`)
  }
  if (formData.createTime?.[0] && formData.createTime?.[1]) {
    conditions.push(`时间:${formatDate(formData.createTime[0])}~${formatDate(formData.createTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索三方用户'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    type: formData.type,
    nickname: formData.nickname || undefined,
    openid: formData.openid || undefined,
    createTime: formatDateRange(formData.createTime),
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.type = undefined
  formData.nickname = undefined
  formData.openid = undefined
  formData.createTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索三方用户" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <yx-search-picker v-model="formData.type" label="三方平台" :dict-type="DICT_TYPE.SYSTEM_SOCIAL_TYPE" all-option />
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        用户昵称
      </view>
      <wd-input
        v-model="formData.nickname"
        placeholder="请输入用户昵称"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        社交 openid
      </view>
      <wd-input
        v-model="formData.openid"
        placeholder="请输入社交 openid"
        clearable
      />
    </view>
    <yx-search-date-range v-model="formData.createTime" label="创建时间" />
  </yx-filter-bar>
</template>
