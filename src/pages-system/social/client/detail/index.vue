<!-- 三方应用详情页 -->
<script lang="ts" setup>
import type { SocialClientRespVO } from '@/api/system/social/client'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteSocialClient, getSocialClient } from '@/api/system/social/client'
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
    navigationBarTitleText: '三方应用详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const dialog = useDialog()
const toast = useToast()
const detailData = ref<SocialClientRespVO>()
const deleting = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/social/index')
}

/** 加载三方应用详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getSocialClient(id)
    return !!detailData.value
  })
}

/** 编辑三方应用 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-system/social/client/form/index?id=${id}`,
  })
}

/** 删除三方应用 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该三方应用吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteSocialClient(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:social-client:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:social-client:reload', getDetail)
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:social-client:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="三方应用详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['system:social-client:update']) ? '编辑三方应用' : ''"
    :can-delete="hasAccessByCodes(['system:social-client:delete'])"
    @retry="getDetail" @back="handleBack"
    @primary="handleEdit" @delete="handleDelete"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="编号" :value="detailData?.id" />
      <yx-info label="应用名" :value="detailData?.name" />
      <yx-info label="社交平台">
        <dict-tag :type="DICT_TYPE.SYSTEM_SOCIAL_TYPE" :value="detailData?.socialType" />
      </yx-info>
      <yx-info label="用户类型">
        <dict-tag :type="DICT_TYPE.USER_TYPE" :value="detailData?.userType" />
      </yx-info>
      <yx-info label="应用编号" :value="detailData?.clientId" />
      <yx-info label="应用密钥" :value="detailData?.clientSecret" />
      <yx-info label="agentId" :value="detailData?.agentId" />
      <yx-info label="publicKey" :value="detailData?.publicKey" />
      <yx-info label="状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData?.status" />
      </yx-info>
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>
  </yx-detail-page>
</template>
