<!-- 租户详情页 -->
<script lang="ts" setup>
import type { TenantRespVO } from '@/api/system/tenant'
import type { TenantPackageSimpleRespVO } from '@/api/system/tenant/package'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteTenant, getTenant } from '@/api/system/tenant'
import { getSimpleTenantPackageList } from '@/api/system/tenant/package'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '租户详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const dialog = useDialog()
const toast = useToast()
const detailData = ref<TenantRespVO>()
const deleting = ref(false)
const packageList = ref<TenantPackageSimpleRespVO[]>([]) // 租户套餐精简列表，用于显示套餐名

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/tenant/index')
}

/** 加载租户套餐精简列表 */
async function loadPackageList() {
  packageList.value = await getSimpleTenantPackageList()
}

/** 获取租户套餐名称 */
function getPackageName(packageId?: number) {
  if (packageId === 0) {
    return '系统租户'
  }
  const pkg = packageList.value.find(item => item.id === packageId)
  return pkg?.name
}

/** 加载租户详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getTenant(id)
    return !!detailData.value
  })
}

/** 编辑租户 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-system/tenant/tenant/form/index?id=${id}`,
  })
}

/** 删除租户 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该租户吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteTenant(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:tenant:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:tenant:reload', getDetail)
  await loadPackageList()
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:tenant:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="租户详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['system:tenant:update']) ? '编辑租户' : ''"
    :can-delete="hasAccessByCodes(['system:tenant:delete'])"
    @retry="getDetail" @back="handleBack"
    @primary="handleEdit" @delete="handleDelete"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="租户编号" :value="detailData?.id" />
      <yx-info label="租户名称" :value="detailData?.name" />
      <yx-info label="租户套餐" :value="getPackageName(detailData?.packageId)" />
      <yx-info label="联系人" :value="detailData?.contactName" />
      <yx-info label="联系手机" :value="detailData?.contactMobile" />
      <yx-info label="账号额度" :value="detailData?.accountCount" />
      <yx-info label="过期时间" :value="formatDateTime(detailData?.expireTime)" />
      <yx-info label="绑定域名" :value="detailData?.websites?.join(', ')" />
      <yx-info label="租户状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData?.status" />
      </yx-info>
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>
  </yx-detail-page>
</template>
