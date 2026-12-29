<script lang="ts" setup>
import type { DictDataPageReqVO } from '@/api/system/dict/data'
import { useFilterDraft } from '@/hooks/useFilterDraft'

import { computed, reactive, ref, watch } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'

import DictTypeSearchPicker from '../type/components/dict-type-search-picker.vue'

const props = defineProps<{
  dictType?: string
}>()

const emit = defineEmits<{
  search: [data: DictDataPageReqVO]
  reset: []
}>()

const formData = reactive<DictDataPageReqVO>({
  dictType: undefined,
  label: undefined,
  status: undefined,
})
const dictTypePickerRef = ref<InstanceType<typeof DictTypeSearchPicker>>()

const { visible, toggle } = useFilterDraft(formData)
const placeholder = computed(() => {
  const conditions: string[] = []
  if (formData.dictType) {
    conditions.push(`类型:${dictTypePickerRef.value?.format(formData.dictType) || formData.dictType}`)
  }
  if (formData.label) {
    conditions.push(`标签:${formData.label}`)
  }
  if (formData.status !== undefined) {
    conditions.push(`状态:${getDictLabel(DICT_TYPE.COMMON_STATUS, formData.status)}`)
  }
  return conditions.length > 0 ? conditions.join(' | ') : '搜索字典数据'
})

/** 提交搜索条件 */
function handleSearch() {
  visible.value = false
  emit('search', {
    dictType: formData.dictType || undefined,
    label: formData.label || undefined,
    status: formData.status,
  })
}

/** 重置搜索条件 */
function handleReset() {
  formData.dictType = undefined
  formData.label = undefined
  formData.status = undefined
  visible.value = false
  emit('reset')
}

watch(
  () => props.dictType,
  (value) => {
    formData.dictType = value
  },
  { immediate: true },
)
defineExpose({ reset: handleReset })
</script>

<template>
  <yx-filter-bar
    :model-value="visible" title="搜索字典数据" :placeholder="placeholder"
    @update:model-value="toggle" @reset="handleReset" @search="handleSearch"
  >
    <DictTypeSearchPicker ref="dictTypePickerRef" v-model="formData.dictType" />
    <view class="yx-search-form-item">
      <view class="yx-search-form-label">
        字典标签
      </view>
      <wd-input
        v-model="formData.label"
        placeholder="请输入字典标签"
        clearable
      />
    </view>
    <yx-search-picker v-model="formData.status" label="状态" :dict-type="DICT_TYPE.COMMON_STATUS" all-option />
  </yx-filter-bar>
</template>
