<!-- 租户套餐新增和编辑表单 -->
<script lang="ts" setup>
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import type { MenuSimpleRespVO } from '@/api/system/menu'
import type { TenantPackageSaveReqVO } from '@/api/system/tenant/package'
import type YxTreeSelect from '@/components/youxu-ui/yx-tree-select/yx-tree-select.vue'
import { useFormDraft } from '@/hooks/useFormDraft'
import { runOnce } from '@/utils/view-state'

import { computed, onMounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { getSimpleMenuList } from '@/api/system/menu'
import { createTenantPackage, getTenantPackage, updateTenantPackage } from '@/api/system/tenant/package'
import { getIntDictOptions } from '@/hooks/useDict'
import { navigateBackPlus } from '@/utils'
import { CommonStatusEnum, DICT_TYPE } from '@/utils/constants'
import { isIdType, parseId } from '@/utils/id'
import { handleTree } from '@/utils/tree'
import { createFormSchema } from '@/utils/wot'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '租户套餐 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const title = computed(() => `${formData.value.id ? '编辑' : '新增'}租户套餐`)
const formData = ref<TenantPackageSaveReqVO>({
  id: undefined,
  name: '',
  status: CommonStatusEnum.ENABLE,
  remark: '',
  menuIds: [],
})
const formLoading = ref(false)
const formSchema = createFormSchema({
  name: [{ required: true, message: '套餐名称不能为空' }],
  menuIds: [{ required: true, message: '菜单权限不能为空' }],
  status: [{ required: true, message: '状态不能为空' }],
})
const formRef = ref<FormInstance>()
const menuTreeRef = ref<InstanceType<typeof YxTreeSelect>>()
const menuOptions = ref<MenuSimpleRespVO[]>([])
const menuTreeProps = {
  children: 'children',
  label: 'name',
  value: 'id',
}

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/tenant/index')
}

/** 加载菜单树 */
async function loadMenuOptions() {
  menuOptions.value = handleTree(await getSimpleMenuList())
}

/** 加载租户套餐详情 */
const { loadState, dirty, prepare, submitted, finish } = useFormDraft(() => [formData.value])
function getDetail() {
  return prepare(async () => {
    await loadMenuOptions()
    if (props.id == null) return true
    const id = parseId(props.id)
    if (!id) return false
    const data = await getTenantPackage(id)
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
    // 合并全选和半选的菜单节点，半选的父节点也要提交
    const checkedKeys = menuTreeRef.value?.getCheckedKeys(false) || formData.value.menuIds
    const halfCheckedKeys = menuTreeRef.value?.getHalfCheckedKeys() || []
    const data = {
      ...formData.value,
      menuIds: Array.from(new Set([...checkedKeys, ...halfCheckedKeys])).map(parseId).filter(isIdType),
    }
    // 提交请求
    if (data.id) {
      await updateTenantPackage(data)
      toast.success('修改成功')
    } else {
      await createTenantPackage(data)
      toast.success('新增成功')
    }
    // 通知列表刷新并返回
    uni.$emit('system:tenant-package:reload')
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
          <wd-form-item title="套餐名称" title-width="200rpx" prop="name">
            <wd-input
              v-model="formData.name"
              clearable
              placeholder="请输入套餐名称"
            />
          </wd-form-item>
          <yx-tree-select
            ref="menuTreeRef"
            v-model="formData.menuIds"
            label="菜单权限"
            title="菜单权限"
            prop="menuIds"
            label-width="200rpx"
            placeholder="请选择菜单权限"
            :data="menuOptions"
            :props="menuTreeProps"
            :check-strictly="false"
            show-checkbox
            show-toolbar
            filterable
          />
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
