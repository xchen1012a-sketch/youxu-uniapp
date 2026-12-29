<!-- 字典数据新增和编辑表单 -->
<script lang="ts" setup>
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import type { DictDataSaveReqVO } from '@/api/system/dict/data'
import { useFormDraft } from '@/hooks/useFormDraft'
import { runOnce } from '@/utils/view-state'

import { computed, onMounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { createDictData, getDictData, updateDictData } from '@/api/system/dict/data'
import { getIntDictOptions } from '@/hooks/useDict'
import { useDictStore } from '@/store/dict'
import { navigateBackPlus } from '@/utils'
import { CommonStatusEnum, DICT_TYPE } from '@/utils/constants'
import { parseId } from '@/utils/id'
import { createFormSchema } from '@/utils/wot'

import DictTypeFormPicker from '../../type/components/dict-type-form-picker.vue'

const props = defineProps<{
  id?: string
  dictType?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '字典数据 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const dictStore = useDictStore()
const title = computed(() => `${formData.value.id ? '编辑' : '新增'}字典数据`)
const formData = ref<DictDataSaveReqVO>({
  id: undefined,
  dictType: props.dictType || '',
  label: '',
  value: '',
  sort: 0,
  status: CommonStatusEnum.ENABLE,
  colorType: '',
  cssClass: '',
  remark: '',
})
const formLoading = ref(false)
const formSchema = createFormSchema({
  dictType: [{ required: true, message: '字典类型不能为空' }],
  label: [{ required: true, message: '数据标签不能为空' }, { max: 100, message: '数据标签长度不能超过 100 个字符' }],
  value: [{ required: true, message: '数据键值不能为空' }, { max: 100, message: '数据键值长度不能超过 100 个字符' }],
  sort: [{ required: true, message: '显示排序不能为空' }],
  status: [{ required: true, message: '状态不能为空' }],
})
const formRef = ref<FormInstance>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/dict/index')
}

/** 加载字典数据详情 */
const { loadState, dirty, prepare, submitted, finish } = useFormDraft(() => [formData.value])
function getDetail() {
  return prepare(async () => {
    if (props.id == null) return true
    const id = parseId(props.id)
    if (!id) return false
    const data = await getDictData(id)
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
      await updateDictData(formData.value)
      toast.success('修改成功')
    } else {
      await createDictData(formData.value)
      toast.success('新增成功')
    }
    // 通知列表刷新并返回
    uni.$emit('system:dict-data:reload')
    void dictStore.refreshDictCache() // 同步字典缓存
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
          <DictTypeFormPicker v-model="formData.dictType" prop="dictType" :disabled="Boolean(formData.id)" />
          <wd-form-item title="数据标签" title-width="200rpx" prop="label">
            <wd-input
              v-model="formData.label"
              clearable
              placeholder="请输入数据标签"
            />
          </wd-form-item>
          <wd-form-item title="数据键值" title-width="200rpx" prop="value">
            <wd-input
              v-model="formData.value"
              clearable
              placeholder="请输入数据键值"
            />
          </wd-form-item>
          <wd-form-item title="显示排序" title-width="200rpx" prop="sort" center>
            <wd-input-number
              v-model="formData.sort"
              :min="0"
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
          <yx-form-picker
            v-model="formData.colorType"
            label="颜色类型"
            prop="colorType"
            :dict-type="DICT_TYPE.SYSTEM_DICT_COLOR_TYPE"
            dict-kind="str"
            placeholder="请选择颜色类型"
          />
          <wd-form-item title="CSS Class" title-width="200rpx" prop="cssClass">
            <wd-input
              v-model="formData.cssClass"
              clearable
              placeholder="请输入 CSS Class，如 #108ee9"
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
