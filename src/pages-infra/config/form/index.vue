<!-- 参数配置新增和编辑表单 -->
<script lang="ts" setup>
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import type { ConfigSaveReqVO } from '@/api/infra/config'
import { useFormDraft } from '@/hooks/useFormDraft'
import { runOnce } from '@/utils/view-state'

import { computed, onMounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { createConfig, getConfig, updateConfig } from '@/api/infra/config'
import { getBoolDictOptions } from '@/hooks/useDict'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { parseId } from '@/utils/id'
import { createFormSchema } from '@/utils/wot'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '参数配置 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const title = computed(() => `${formData.value.id ? '编辑' : '新增'}参数配置`)
const formData = ref<ConfigSaveReqVO>({
  id: undefined,
  category: '',
  name: '',
  key: '',
  value: '',
  visible: true,
  remark: '',
})
const formLoading = ref(false)
const formSchema = createFormSchema({
  category: [{ required: true, message: '参数分类不能为空' }, { max: 50, message: '参数分类长度不能超过 50 个字符' }],
  name: [{ required: true, message: '参数名称不能为空' }, { max: 100, message: '参数名称长度不能超过 100 个字符' }],
  key: [{ required: true, message: '参数键名不能为空' }, { max: 100, message: '参数键名长度不能超过 100 个字符' }],
  value: [{ required: true, message: '参数键值不能为空' }, { max: 500, message: '参数键值长度不能超过 500 个字符' }],
  visible: [{ required: true, message: '是否可见不能为空' }],
})
const formRef = ref<FormInstance>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/config/index')
}

/** 加载参数配置详情 */
const { loadState, dirty, prepare, submitted, finish } = useFormDraft(() => [formData.value])
function getDetail() {
  return prepare(async () => {
    if (props.id == null) return true
    const id = parseId(props.id)
    if (!id) return false
    const data = await getConfig(id)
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
      await updateConfig(formData.value)
      toast.success('修改成功')
    } else {
      await createConfig(formData.value)
      toast.success('新增成功')
    }
    // 通知列表刷新并返回
    uni.$emit('infra:config:reload')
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
          <wd-form-item title="参数分类" title-width="200rpx" prop="category">
            <wd-input
              v-model="formData.category"
              clearable
              placeholder="请输入参数分类"
            />
          </wd-form-item>
          <wd-form-item title="参数名称" title-width="200rpx" prop="name">
            <wd-input
              v-model="formData.name"
              clearable
              placeholder="请输入参数名称"
            />
          </wd-form-item>
          <wd-form-item title="参数键名" title-width="200rpx" prop="key">
            <wd-input
              v-model="formData.key"
              clearable
              placeholder="请输入参数键名"
            />
          </wd-form-item>
        </wd-cell-group>
      </yx-section>
      <yx-section title="参数设置">
        <wd-cell-group border>
          <wd-form-item title="参数键值" title-width="200rpx" prop="value">
            <wd-input
              v-model="formData.value"
              clearable
              placeholder="请输入参数键值"
            />
          </wd-form-item>
          <wd-form-item title="是否可见" title-width="200rpx" prop="visible" center>
            <wd-radio-group v-model="formData.visible" type="button">
              <wd-radio
                v-for="dict in getBoolDictOptions(DICT_TYPE.INFRA_BOOLEAN_STRING)"
                :key="`${dict.value}`"
                :value="dict.value"
              >
                {{ dict.label }}
              </wd-radio>
            </wd-radio-group>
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
