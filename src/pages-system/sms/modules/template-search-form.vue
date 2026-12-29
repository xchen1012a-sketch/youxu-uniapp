<script lang="ts" setup>
import type { SmsTemplatePageReqVO } from '@/api/system/sms/template'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive, ref } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'
import { formatDate, formatDateRange } from '@/utils/date'

import SmsChannelSearchPicker from '../channel/components/sms-channel-search-picker.vue'

const emit = defineEmits<{
  search: [data: SmsTemplatePageReqVO]
  reset: []
}>()

const channelPickerRef = ref<InstanceType<typeof SmsChannelSearchPicker>>()
const formData = reactive({
  code: undefined as string | undefined,
  content: undefined as string | undefined,
  type: undefined as number | undefined,
  status: undefined as number | undefined,
  apiTemplateId: undefined as string | undefined,
  channelId: undefined as number | undefined,
  createTime: [undefined, undefined] as [number | undefined, number | undefined],
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.code) {
    conditions.push(`编码:${formData.code}`)
  }
  if (formData.content) {
    conditions.push(`内容:${formData.content}`)
  }
  if (formData.type !== undefined) {
    conditions.push(`类型:${getDictLabel(DICT_TYPE.SYSTEM_SMS_TEMPLATE_TYPE, formData.type)}`)
  }
  if (formData.status !== undefined) {
    conditions.push(`状态:${getDictLabel(DICT_TYPE.COMMON_STATUS, formData.status)}`)
  }
  if (formData.apiTemplateId) {
    conditions.push(`API:${formData.apiTemplateId}`)
  }
  if (formData.channelId) {
    conditions.push(`渠道:${channelPickerRef.value?.format(formData.channelId) || formData.channelId}`)
  }
  if (formData.createTime?.[0] && formData.createTime?.[1]) {
    conditions.push(`时间:${formatDate(formData.createTime[0])}~${formatDate(formData.createTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索短信模板'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    code: formData.code || undefined,
    content: formData.content || undefined,
    type: formData.type,
    status: formData.status,
    apiTemplateId: formData.apiTemplateId || undefined,
    channelId: formData.channelId,
    createTime: formatDateRange(formData.createTime),
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.code = undefined
  formData.content = undefined
  formData.type = undefined
  formData.status = undefined
  formData.apiTemplateId = undefined
  formData.channelId = undefined
  formData.createTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索短信模板" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        模板编码
      </view>
      <wd-input
        v-model="formData.code"
        placeholder="请输入模板编码"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.type" label="短信类型" :dict-type="DICT_TYPE.SYSTEM_SMS_TEMPLATE_TYPE" all-option />
    <yx-search-picker v-model="formData.status" label="开启状态" :dict-type="DICT_TYPE.COMMON_STATUS" all-option />
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        API 模板编号
      </view>
      <wd-input
        v-model="formData.apiTemplateId"
        placeholder="请输入 API 模板编号"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        模板内容
      </view>
      <wd-input v-model="formData.content" placeholder="请输入模板内容" clearable />
    </view>
    <SmsChannelSearchPicker ref="channelPickerRef" v-model="formData.channelId" />
    <yx-search-date-range v-model="formData.createTime" label="创建时间" />
  </yx-filter-bar>
</template>
