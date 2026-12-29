<!-- 租户新增和编辑表单 -->
<script lang="ts" setup>
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import type { TenantSaveReqVO } from '@/api/system/tenant'
import { useFormDraft } from '@/hooks/useFormDraft'
import { runOnce } from '@/utils/view-state'

import { computed, onMounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { createTenant, getTenant, updateTenant } from '@/api/system/tenant'
import { getIntDictOptions } from '@/hooks/useDict'
import TenantPackageFormPicker from '@/pages-system/tenant/package/components/tenant-package-form-picker.vue'
import { arrayToLines, linesToArray, navigateBackPlus } from '@/utils'
import { CommonStatusEnum, DICT_TYPE } from '@/utils/constants'
import { formatDate } from '@/utils/date'
import { parseId } from '@/utils/id'
import { createFormSchema } from '@/utils/wot'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '租户 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const title = computed(() => `${formData.value.id ? '编辑' : '新增'}租户`)
const formData = ref<TenantSaveReqVO>({
  id: undefined,
  name: '',
  packageId: undefined,
  contactName: '',
  contactMobile: '',
  accountCount: undefined,
  expireTime: undefined,
  websites: [],
  status: CommonStatusEnum.ENABLE,
  username: '',
  password: '',
})
const formLoading = ref(false)
const formSchema = createFormSchema({
  name: [{ required: true, message: '租户名称不能为空' }],
  packageId: [{ required: true, message: '租户套餐不能为空' }],
  contactName: [{ required: true, message: '联系人不能为空' }],
  contactMobile: [{ type: 'mobile', message: '联系手机格式不正确' }],
  accountCount: [{ required: true, message: '账号额度不能为空' }],
  expireTime: [{ required: true, message: '过期时间不能为空' }],
  username: [
    { required: () => !formData.value.id, message: '用户名称不能为空' },
    { min: 4, max: 30, message: '用户名称长度为 4-30 个字符' },
    { pattern: /^[a-z\d]+$/i, message: '用户名称只能包含数字、字母' },
  ],
  password: [{ required: () => !formData.value.id, message: '用户密码不能为空' }, { min: 4, max: 16, message: '密码长度为 4-16 位' }],
})
const formRef = ref<FormInstance>()
const pickerVisible = ref<Record<string, boolean>>({})
const websitesText = ref('') // 绑定域名文本（换行分隔）

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/tenant/index')
}

/** 加载租户详情 */
const { loadState, dirty, prepare, submitted, finish } = useFormDraft(() => [formData.value, websitesText.value])
function getDetail() {
  return prepare(async () => {
    if (props.id == null) return true
    const id = parseId(props.id)
    if (!id) return false
    const data = await getTenant(id)
    if (!data) return false
    formData.value = data
    websitesText.value = arrayToLines(formData.value.websites)
    return !!formData.value
  })
}

/** 提交表单 */
const handleSubmit = runOnce(async () => {
  if (submitted.value || loadState.value !== 'ready' || formLoading.value || !formRef.value) return
  // 绑定域名按换行拆成数组
  formData.value.websites = linesToArray(websitesText.value)
  // 校验表单
  const { valid } = await formRef.value.validate()
  if (!valid) {
    return
  }
  formLoading.value = true
  try {
    // 提交请求
    if (formData.value.id) {
      await updateTenant(formData.value)
      toast.success('修改成功')
    } else {
      await createTenant(formData.value)
      toast.success('新增成功')
    }
    // 通知列表刷新并返回
    uni.$emit('system:tenant:reload')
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
          <wd-form-item title="租户名称" title-width="200rpx" prop="name">
            <wd-input
              v-model="formData.name"
              clearable
              placeholder="请输入租户名称"
            />
          </wd-form-item>
          <TenantPackageFormPicker v-model="formData.packageId" prop="packageId" />
          <wd-form-item title="联系人" title-width="200rpx" prop="contactName">
            <wd-input
              v-model="formData.contactName"
              clearable
              placeholder="请输入联系人"
            />
          </wd-form-item>
          <wd-form-item title="联系手机" title-width="200rpx" prop="contactMobile">
            <wd-input
              v-model="formData.contactMobile"
              clearable
              placeholder="请输入联系手机"
            />
          </wd-form-item>
          <!-- 新增时显示用户名和密码 -->
          <wd-form-item v-if="!formData.id" title="用户名称" title-width="200rpx" prop="username">
            <wd-input
              v-model="formData.username"
              clearable
              placeholder="请输入用户名称"
            />
          </wd-form-item>
          <wd-form-item v-if="!formData.id" title="用户密码" title-width="200rpx" prop="password">
            <wd-input
              v-model="formData.password"
              show-password
              clearable
              placeholder="请输入用户密码"
            />
          </wd-form-item>
        </wd-cell-group>
      </yx-section>
      <yx-section title="套餐与使用限制">
        <wd-cell-group border>
          <wd-form-item title="账号额度" title-width="200rpx" prop="accountCount" center>
            <wd-input-number
              v-model="formData.accountCount"
              :min="0"
              :precision="0"
              allow-null
            />
          </wd-form-item>
          <wd-form-item
            title="过期时间"
            title-width="200rpx"
            prop="expireTime"
            is-link
            :value="formatDate(formData.expireTime)"
            placeholder="请选择过期时间"
            @click="pickerVisible.expireTime = true"
          />
          <wd-datetime-picker
            v-model:visible="pickerVisible.expireTime"
            :model-value="formData.expireTime ?? ''"
            title="请选择过期时间"
            type="date"
            @update:model-value="formData.expireTime = $event === '' ? undefined : $event"
          />
          <wd-form-item title="绑定域名" title-width="200rpx" prop="websites">
            <wd-textarea
              v-model="websitesText"
              clearable
              placeholder="请输入绑定域名，多个换行分隔"
              :rows="2"
            />
          </wd-form-item>
          <wd-form-item title="租户状态" title-width="200rpx" prop="status" center>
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
