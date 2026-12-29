<script lang="ts" setup>
import type { SmsLogPageReqVO } from '@/api/system/sms/log'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive, ref } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'
import { formatDate, formatDateRange } from '@/utils/date'

import SmsChannelSearchPicker from '../channel/components/sms-channel-search-picker.vue'

const emit = defineEmits<{
  search: [data: SmsLogPageReqVO]
  reset: []
}>()

const channelPickerRef = ref<InstanceType<typeof SmsChannelSearchPicker>>()
const formData = reactive({
  mobile: undefined as string | undefined,
  channelId: undefined as number | undefined,
  sendStatus: undefined as number | undefined,
  receiveStatus: undefined as number | undefined,
  sendTime: [undefined, undefined] as [number | undefined, number | undefined],
  receiveTime: [undefined, undefined] as [number | undefined, number | undefined],
})

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.mobile) {
    conditions.push(`手机号:${formData.mobile}`)
  }
  if (formData.channelId) {
    conditions.push(`渠道:${channelPickerRef.value?.format(formData.channelId) || formData.channelId}`)
  }
  if (formData.sendStatus !== undefined) {
    conditions.push(`发送:${getDictLabel(DICT_TYPE.SYSTEM_SMS_SEND_STATUS, formData.sendStatus)}`)
  }
  if (formData.receiveStatus !== undefined) {
    conditions.push(`接收:${getDictLabel(DICT_TYPE.SYSTEM_SMS_RECEIVE_STATUS, formData.receiveStatus)}`)
  }
  if (formData.sendTime?.[0] && formData.sendTime?.[1]) {
    conditions.push(`发送时间:${formatDate(formData.sendTime[0])}~${formatDate(formData.sendTime[1])}`)
  }
  if (formData.receiveTime?.[0] && formData.receiveTime?.[1]) {
    conditions.push(`接收时间:${formatDate(formData.receiveTime[0])}~${formatDate(formData.receiveTime[1])}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索短信日志'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    mobile: formData.mobile || undefined,
    channelId: formData.channelId,
    sendStatus: formData.sendStatus,
    receiveStatus: formData.receiveStatus,
    sendTime: formatDateRange(formData.sendTime),
    receiveTime: formatDateRange(formData.receiveTime),
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.mobile = undefined
  formData.channelId = undefined
  formData.sendStatus = undefined
  formData.receiveStatus = undefined
  formData.sendTime = [undefined, undefined]
  formData.receiveTime = [undefined, undefined]
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索短信日志" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        手机号
      </view>
      <wd-input
        v-model="formData.mobile"
        placeholder="请输入手机号"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.sendStatus" label="发送状态" :dict-type="DICT_TYPE.SYSTEM_SMS_SEND_STATUS" all-option />
    <yx-search-picker v-model="formData.receiveStatus" label="接收状态" :dict-type="DICT_TYPE.SYSTEM_SMS_RECEIVE_STATUS" all-option />
    <SmsChannelSearchPicker ref="channelPickerRef" v-model="formData.channelId" />
    <yx-search-date-range v-model="formData.sendTime" label="发送时间" />
    <yx-search-date-range v-model="formData.receiveTime" label="接收时间" />
  </yx-filter-bar>
</template>
