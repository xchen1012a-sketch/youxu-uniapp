<!-- 三方应用新增和编辑表单 -->
<script lang="ts" setup>
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import type { SocialClientSaveReqVO } from '@/api/system/social/client'
import { useFormDraft } from '@/hooks/useFormDraft'
import { runOnce } from '@/utils/view-state'

import { computed, onMounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { createSocialClient, getSocialClient, updateSocialClient } from '@/api/system/social/client'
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
    navigationBarTitleText: '三方应用 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const title = computed(() => `${formData.value.id ? '编辑' : '新增'}三方应用`)
const formData = ref<SocialClientSaveReqVO>({
  id: undefined,
  name: '',
  socialType: undefined,
  userType: undefined,
  clientId: '',
  clientSecret: '',
  agentId: '',
  publicKey: '',
  status: CommonStatusEnum.ENABLE,
})
const formLoading = ref(false)
const formSchema = createFormSchema({
  name: [{ required: true, message: '应用名不能为空' }],
  socialType: [{ required: true, message: '社交平台不能为空' }],
  userType: [{ required: true, message: '用户类型不能为空' }],
  clientId: [{ required: true, message: '应用编号不能为空' }],
  clientSecret: [{ required: true, message: '应用密钥不能为空' }],
})
const formRef = ref<FormInstance>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/social/index')
}

/** 加载三方应用详情 */
const { loadState, dirty, prepare, submitted, finish } = useFormDraft(() => [formData.value])
function getDetail() {
  return prepare(async () => {
    if (props.id == null) return true
    const id = parseId(props.id)
    if (!id) return false
    const data = await getSocialClient(id)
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
      await updateSocialClient(formData.value)
      toast.success('修改成功')
    } else {
      await createSocialClient(formData.value)
      toast.success('新增成功')
    }
    // 通知列表刷新并返回
    uni.$emit('system:social-client:reload')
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
          <wd-form-item title="应用名" title-width="200rpx" prop="name">
            <wd-input
              v-model="formData.name"
              clearable
              placeholder="请输入应用名"
            />
          </wd-form-item>
          <yx-form-picker
            v-model="formData.socialType"
            label="社交平台"
            prop="socialType"
            :dict-type="DICT_TYPE.SYSTEM_SOCIAL_TYPE"
            placeholder="请选择社交平台"
          />
          <wd-form-item title="用户类型" title-width="200rpx" prop="userType" center>
            <wd-radio-group v-model="formData.userType" type="button">
              <wd-radio
                v-for="dict in getIntDictOptions(DICT_TYPE.USER_TYPE)"
                :key="dict.value"
                :value="dict.value"
              >
                {{ dict.label }}
              </wd-radio>
            </wd-radio-group>
          </wd-form-item>
        </wd-cell-group>
      </yx-section>
      <yx-section title="接入配置">
        <wd-cell-group border>
          <wd-form-item title="应用编号" title-width="200rpx" prop="clientId">
            <wd-input
              v-model="formData.clientId"
              clearable
              placeholder="请输入应用编号，对应各平台的 appKey"
            />
          </wd-form-item>
          <wd-form-item title="应用密钥" title-width="200rpx" prop="clientSecret">
            <wd-input
              v-model="formData.clientSecret"
              clearable
              placeholder="请输入应用密钥，对应各平台的 appSecret"
            />
          </wd-form-item>
          <wd-form-item v-if="formData.socialType === 30" title="agentId" title-width="200rpx" prop="agentId">
            <wd-input
              v-model="formData.agentId"
              clearable
              placeholder="授权方的网页应用 ID，有则填"
            />
          </wd-form-item>
          <wd-form-item v-if="formData.socialType === 40" title="publicKey" title-width="200rpx" prop="publicKey">
            <wd-input
              v-model="formData.publicKey"
              clearable
              placeholder="请输入 publicKey 公钥"
            />
          </wd-form-item>
          <wd-form-item title="状态" title-width="200rpx" prop="status" center>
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
    </wd-form>
  </yx-form-page>
</template>
