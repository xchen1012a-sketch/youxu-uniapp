<!-- 邮件模板新增和编辑表单 -->
<script lang="ts" setup>
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import type { MailTemplateSaveReqVO } from '@/api/system/mail/template'
import { useFormDraft } from '@/hooks/useFormDraft'
import { runOnce } from '@/utils/view-state'

import { computed, onMounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { createMailTemplate, getMailTemplate, updateMailTemplate } from '@/api/system/mail/template'
import { getIntDictOptions } from '@/hooks/useDict'
import { navigateBackPlus } from '@/utils'
import { CommonStatusEnum, DICT_TYPE } from '@/utils/constants'
import { parseId } from '@/utils/id'
import { createFormSchema } from '@/utils/wot'

import MailAccountFormPicker from '../../account/components/mail-account-form-picker.vue'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '邮件模板 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const title = computed(() => `${formData.value.id ? '编辑' : '新增'}邮件模板`)
const formData = ref<MailTemplateSaveReqVO>({
  id: undefined,
  name: '',
  code: '',
  accountId: undefined,
  nickname: '',
  title: '',
  content: '',
  status: CommonStatusEnum.ENABLE,
  remark: '',
})
const formLoading = ref(false)
const formSchema = createFormSchema({
  name: [{ required: true, message: '模板名称不能为空' }],
  code: [{ required: true, message: '模板编码不能为空' }],
  accountId: [{ required: true, message: '邮箱账号不能为空' }],
  title: [{ required: true, message: '模板标题不能为空' }],
  content: [{ required: true, message: '模板内容不能为空' }],
  status: [{ required: true, message: '开启状态不能为空' }],
})
const formRef = ref<FormInstance>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/mail/index')
}

/** 加载邮件模板详情 */
const { loadState, dirty, prepare, submitted, finish } = useFormDraft(() => [formData.value])
function getDetail() {
  return prepare(async () => {
    if (props.id == null) return true
    const id = parseId(props.id)
    if (!id) return false
    const data = await getMailTemplate(id)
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
      await updateMailTemplate(formData.value)
      toast.success('修改成功')
    } else {
      await createMailTemplate(formData.value)
      toast.success('新增成功')
    }
    // 通知列表刷新并返回
    uni.$emit('system:mail-template:reload')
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
          <wd-form-item title="模板名称" title-width="200rpx" prop="name">
            <wd-input
              v-model="formData.name"
              clearable
              placeholder="请输入模板名称"
            />
          </wd-form-item>
          <wd-form-item title="模板编码" title-width="200rpx" prop="code">
            <wd-input
              v-model="formData.code"
              clearable
              placeholder="请输入模板编码"
            />
          </wd-form-item>
          <MailAccountFormPicker v-model="formData.accountId" prop="accountId" />
          <wd-form-item title="发送人名称" title-width="200rpx">
            <wd-input
              v-model="formData.nickname"
              clearable
              placeholder="请输入发送人名称"
            />
          </wd-form-item>
        </wd-cell-group>
      </yx-section>
      <yx-section title="邮件内容">
        <wd-cell-group border>
          <wd-form-item title="模板标题" title-width="200rpx" prop="title">
            <wd-input
              v-model="formData.title"
              clearable
              placeholder="请输入模板标题"
            />
          </wd-form-item>
          <wd-form-item title="模板内容" title-width="200rpx" prop="content">
            <wd-textarea
              v-model="formData.content"
              clearable
              placeholder="请输入模板内容"
              :rows="4"
            />
          </wd-form-item>
          <wd-form-item title="开启状态" title-width="200rpx" prop="status" center>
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
          <wd-form-item title="备注" title-width="200rpx">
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
