<!-- 短信渠道新增和编辑表单 -->
<script lang="ts" setup>
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import type { SmsChannelSaveReqVO } from '@/api/system/sms/channel'
import { useFormDraft } from '@/hooks/useFormDraft'
import { runOnce } from '@/utils/view-state'

import { computed, onMounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { createSmsChannel, getSmsChannel, updateSmsChannel } from '@/api/system/sms/channel'
import { getIntDictOptions } from '@/hooks/useDict'
import { navigateBackPlus } from '@/utils'
import { CommonStatusEnum, DICT_TYPE } from '@/utils/constants'
import { parseId } from '@/utils/id'
import { createFormSchema } from '@/utils/wot'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '短信渠道 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const title = computed(() => `${formData.value.id ? '编辑' : '新增'}短信渠道`)
const formData = ref<SmsChannelSaveReqVO>({
  id: undefined,
  signature: '',
  code: '',
  status: CommonStatusEnum.ENABLE,
  apiKey: '',
  apiSecret: '',
  callbackUrl: '',
  remark: '',
})
const formLoading = ref(false)
const formSchema = createFormSchema({
  signature: [{ required: true, message: '短信签名不能为空' }],
  code: [{ required: true, message: '渠道编码不能为空' }],
  status: [{ required: true, message: '启用状态不能为空' }],
  apiKey: [{ required: true, message: 'API 账号不能为空' }],
})
const formRef = ref<FormInstance>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/sms/index')
}

/** 加载短信渠道详情 */
const { loadState, dirty, prepare, submitted, finish } = useFormDraft(() => [formData.value])
function getDetail() {
  return prepare(async () => {
    if (props.id == null) return true
    const id = parseId(props.id)
    if (!id) return false
    const data = await getSmsChannel(id)
    if (!data) return false
    formData.value = data
    return !!formData.value
  })
}

/** 提交表单 */
const handleSubmit = runOnce(async () => {
  if (submitted.value || loadState.value !== 'ready' || formLoading.value || !formRef.value) return
  // 校验表单
  const { valid } = await formRef.value.validate()
  if (!valid) {
    return
  }
  formLoading.value = true
  try {
    // 提交请求
    if (formData.value.id) {
      await updateSmsChannel(formData.value)
      toast.success('修改成功')
    } else {
      await createSmsChannel(formData.value)
      toast.success('新增成功')
    }
    // 通知列表刷新并返回
    uni.$emit('system:sms-channel:reload')
    finish(handleBack)
  } finally {
    formLoading.value = false
  }
})

/** 初始化 */
onMounted(getDetail)
</script>

<template>
  <yx-form-page
    :title="title" :state="loadState" :busy="formLoading" :disabled="submitted" :dirty="dirty"
    @retry="getDetail" @back="handleBack" @submit="handleSubmit"
  >
    <!-- 表单 -->
    <wd-form ref="formRef" :model="formData" :schema="formSchema">
      <yx-section title="基本信息">
        <wd-cell-group border>
          <wd-form-item title="短信签名" title-width="200rpx" prop="signature">
            <wd-input
              v-model="formData.signature"
              clearable
              placeholder="请输入短信签名"
            />
          </wd-form-item>
          <yx-form-picker
            v-model="formData.code"
            label="渠道编码"
            prop="code"
            :dict-type="DICT_TYPE.SYSTEM_SMS_CHANNEL_CODE"
            dict-kind="str"
            placeholder="请选择渠道编码"
          />
          <wd-form-item title="启用状态" title-width="200rpx" prop="status" center>
            <wd-radio-group v-model="formData.status" type="button">
              <wd-radio
                v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
                :key="dict.value"
                :value="dict.value"
              >
                {{ dict.label }}
              </wd-radio>
            </wd-radio-group>
          </wd-form-item>
        </wd-cell-group>
      </yx-section>
      <yx-section title="接口配置">
        <wd-cell-group border>
          <wd-form-item title="API 账号" title-width="200rpx" prop="apiKey">
            <wd-input
              v-model="formData.apiKey"
              clearable
              placeholder="请输入短信 API 账号"
            />
          </wd-form-item>
          <wd-form-item title="API 密钥" title-width="200rpx" prop="apiSecret">
            <wd-input
              v-model="formData.apiSecret"
              clearable
              placeholder="请输入短信 API 密钥"
            />
          </wd-form-item>
          <wd-form-item title="回调 URL" title-width="200rpx" prop="callbackUrl">
            <wd-input
              v-model="formData.callbackUrl"
              clearable
              placeholder="请输入短信发送回调 URL"
            />
          </wd-form-item>
          <wd-form-item title="备注" title-width="200rpx" prop="remark">
            <wd-textarea
              v-model="formData.remark"
              clearable
              placeholder="请输入备注"
            />
          </wd-form-item>
        </wd-cell-group>
      </yx-section>
    </wd-form>
  </yx-form-page>
</template>
