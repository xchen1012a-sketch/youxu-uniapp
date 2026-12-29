<!-- 角色详情页 -->
<script lang="ts" setup>
import type { RoleRespVO } from '@/api/system/role'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { computed, onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteRole, getRole } from '@/api/system/role'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { DICT_TYPE, SystemRoleTypeEnum } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

import DataPermissionForm from '../modules/data-permission-form.vue'
import MenuPermissionForm from '../modules/menu-permission-form.vue'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '角色详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const dialog = useDialog()
const toast = useToast()
const detailData = ref<RoleRespVO>()
const deleting = ref(false)
const menuPermissionVisible = ref(false)
const dataPermissionVisible = ref(false)
const moreActions = computed(() => {
  const actions: Array<{ name: string, value: string }> = []
  if (hasAccessByCodes(['system:permission:assign-role-menu'])) {
    actions.push({ name: '菜单权限', value: 'assignMenu' })
  }
  if (hasAccessByCodes(['system:permission:assign-role-data-scope'])) {
    actions.push({ name: '数据权限', value: 'assignDataScope' })
  }
  return actions
}) // 更多操作菜单项，按权限显示

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/role/index')
}

/** 加载角色详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getRole(id)
    return !!detailData.value
  })
}

/** 编辑角色 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-system/role/form/index?id=${id}`,
  })
}

/** 删除角色 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该角色吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteRole(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:role:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 选择更多操作 */
function handleMoreAction({ item }: { item: { value: string } }) {
  if (item.value === 'assignMenu') {
    menuPermissionVisible.value = true
  } else if (item.value === 'assignDataScope') {
    dataPermissionVisible.value = true
  }
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:role:reload', getDetail)
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:role:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="角色详情" :state="loadState" :busy="deleting" :primary="detailData?.type === SystemRoleTypeEnum.CUSTOM && hasAccessByCodes(['system:role:update']) ? '编辑角色' : ''"
    :can-delete="detailData?.type === SystemRoleTypeEnum.CUSTOM && hasAccessByCodes(['system:role:delete'])"
    :actions="moreActions" @retry="getDetail"
    @back="handleBack" @primary="handleEdit"
    @delete="handleDelete" @select="handleMoreAction"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="角色名称" :value="detailData?.name" />
      <yx-info label="角色标识" :value="detailData?.code" />
      <yx-info label="显示顺序" :value="detailData?.sort" />
      <yx-info label="状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData?.status" />
      </yx-info>
      <yx-info label="备注" :value="detailData?.remark" />
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>

    <!-- 菜单权限弹窗 -->
    <MenuPermissionForm v-model="menuPermissionVisible" :role="detailData" @success="getDetail" />
    <!-- 数据权限弹窗 -->
    <DataPermissionForm v-model="dataPermissionVisible" :role="detailData" @success="getDetail" />
  </yx-detail-page>
</template>
