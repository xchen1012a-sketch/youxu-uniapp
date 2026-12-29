<!-- 岗位新增和编辑表单 -->
<script lang="ts" setup>
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import type { PostSaveReqVO } from '@/api/system/post'
import { useFormDraft } from '@/hooks/useFormDraft'
import { runOnce } from '@/utils/view-state'

import { computed, onMounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { createPost, getPost, updatePost } from '@/api/system/post'
import { navigateBackPlus } from '@/utils'
import { CommonStatusEnum } from '@/utils/constants'
import { parseId } from '@/utils/id'
import { createFormSchema } from '@/utils/wot'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '岗位 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const title = computed(() => `${formData.value.id ? '编辑' : '新增'}岗位`)
const formData = ref<PostSaveReqVO>({
  id: undefined,
  name: '',
  code: '',
  sort: 0,
  status: CommonStatusEnum.ENABLE,
  remark: '',
})
const formLoading = ref(false)
const formSchema = createFormSchema({
  name: [{ required: true, message: '岗位名称不能为空' }, { max: 50, message: '岗位名称长度不能超过 50 个字符' }],
  code: [{ required: true, message: '岗位编码不能为空' }, { max: 64, message: '岗位编码长度不能超过 64 个字符' }],
  sort: [{ required: true, message: '显示顺序不能为空' }],
  status: [{ required: true, message: '状态不能为空' }],
  remark: [{ max: 200, message: '备注长度不能超过 200 个字符' }],
})
const formRef = ref<FormInstance>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/post/index')
}

/** 加载岗位详情 */
const { loadState, dirty, prepare, submitted, finish } = useFormDraft(() => [formData.value])
function getDetail() {
  return prepare(async () => {
    if (props.id == null) return true
    const id = parseId(props.id)
    if (!id) return false
    const data = await getPost(id)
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
      await updatePost(formData.value)
      toast.success('修改成功')
    } else {
      await createPost(formData.value)
      toast.success('新增成功')
    }
    // 通知列表刷新并返回
    uni.$emit('system:post:reload')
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
          <wd-form-item title="岗位名称" title-width="180rpx" prop="name">
            <wd-input
              v-model="formData.name"
              clearable
              placeholder="请输入岗位名称"
            />
          </wd-form-item>
          <wd-form-item title="岗位编码" title-width="180rpx" prop="code">
            <wd-input
              v-model="formData.code"
              clearable
              placeholder="请输入岗位编码"
            />
          </wd-form-item>
          <wd-form-item title="显示顺序" title-width="180rpx" prop="sort" center>
            <wd-input-number
              v-model="formData.sort"
              :min="0"
            />
          </wd-form-item>
          <wd-form-item title="状态" title-width="180rpx" prop="status" center>
            <wd-switch
              v-model="formData.status"
              :active-value="CommonStatusEnum.ENABLE"
              :inactive-value="CommonStatusEnum.DISABLE"
            />
          </wd-form-item>
          <wd-form-item title="备注" title-width="180rpx" prop="remark">
            <wd-textarea
              v-model="formData.remark"
              placeholder="请输入备注"
              :maxlength="200"
              show-word-limit
              clearable
            />
          </wd-form-item>
        </wd-cell-group>
      </yx-section>
    </wd-form>
  </yx-form-page>
</template>
