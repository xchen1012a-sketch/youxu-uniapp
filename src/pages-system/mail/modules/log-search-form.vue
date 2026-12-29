<script lang="ts" setup>
import type { MailLogPageReqVO } from '@/api/system/mail/log'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive, ref } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'
import { formatDate, formatDateRange } from '@/utils/date'

import MailAccountSearchPicker from '../account/components/mail-account-search-picker.vue'

const emit = defineEmits<{
  search: [data: MailLogPageReqVO]
  reset: []
}>()

const formData = reactive({
  sendTime: [undefined, undefined] as [number | undefined, number | undefined],
  userId: undefined as number | undefined,
  userType: undefined as number | undefined,
  sendStatus: undefined as number | undefined,
  accountId: undefined as number | undefined,
  templateId: undefined as number | undefined,
  toMail: undefined as string | undefined,
}) // 搜索表单数据
const accountPickerRef = ref<InstanceType<typeof MailAccountSearchPicker>>()

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.sendTime?.[0] && formData.sendTime?.[1]) {
    conditions.push(`时间:${formatDate(formData.sendTime[0])}~${formatDate(formData.sendTime[1])}`)
  }
  if (formData.userId) {
    conditions.push(`用户:${formData.userId}`)
  }
  if (formData.userType !== undefined) {
    conditions.push(`类型:${getDictLabel(DICT_TYPE.USER_TYPE, formData.userType)}`)
  }
  if (formData.sendStatus !== undefined) {
    conditions.push(`发送:${getDictLabel(DICT_TYPE.SYSTEM_MAIL_SEND_STATUS, formData.sendStatus)}`)
  }
  if (formData.accountId) {
    conditions.push(`账号:${accountPickerRef.value?.format(formData.accountId) || formData.accountId}`)
  }
  if (formData.templateId) {
    conditions.push(`模板:${formData.templateId}`)
  }
  if (formData.toMail) {
    conditions.push(`接收:${formData.toMail}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索邮件日志'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    sendTime: formatDateRange(formData.sendTime),
    userId: formData.userId,
    userType: formData.userType,
    sendStatus: formData.sendStatus,
    accountId: formData.accountId || undefined,
    templateId: formData.templateId || undefined,
    toMail: formData.toMail || undefined,
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.sendTime = [undefined, undefined]
  formData.userId = undefined
  formData.userType = undefined
  formData.sendStatus = undefined
  formData.accountId = undefined
  formData.templateId = undefined
  formData.toMail = undefined
  visible.value = false
  emit('reset')
}
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索邮件日志" :placeholder="placeholder"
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
    <yx-search-picker v-model="formData.sendStatus" label="发送状态" :dict-type="DICT_TYPE.SYSTEM_MAIL_SEND_STATUS" all-option />
    <MailAccountSearchPicker ref="accountPickerRef" v-model="formData.accountId" />
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        模板编号
      </view>
      <wd-input
        v-model="formData.templateId"
        placeholder="请输入模板编号"
        clearable
      />
    </view>
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        接收邮箱
      </view>
      <wd-input
        v-model="formData.toMail"
        placeholder="请输入接收邮箱"
        clearable
      />
    </view>
    <yx-search-date-range v-model="formData.sendTime" label="发送时间" />
  </yx-filter-bar>
</template>
