<!-- OAuth2 客户端详情页 -->
<script lang="ts" setup>
import type { OAuth2ClientRespVO } from '@/api/system/oauth2/client'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteOAuth2Client, getOAuth2Client } from '@/api/system/oauth2/client'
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
    navigationBarTitleText: '应用详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const detailData = ref<OAuth2ClientRespVO>()
const deleting = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/oauth2/index')
}

/** 加载 OAuth2 客户端详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getOAuth2Client(id)
    return !!detailData.value
  })
}

/** 编辑 OAuth2 客户端 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-system/oauth2/client/form/index?id=${id}`,
  })
}

/** 删除 OAuth2 客户端 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该应用吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteOAuth2Client(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:oauth2-client:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:oauth2-client:reload', getDetail)
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:oauth2-client:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="应用详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['system:oauth2-client:update']) ? '编辑应用' : ''"
    :can-delete="hasAccessByCodes(['system:oauth2-client:delete'])"
    @retry="getDetail" @back="handleBack"
    @primary="handleEdit" @delete="handleDelete"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="客户端编号" :value="detailData?.clientId" />
      <yx-info label="客户端密钥" :value="detailData?.secret" />
      <yx-info label="应用名" :value="detailData?.name" />
      <yx-info label="应用图标">
        <wd-img v-if="detailData?.logo" :src="detailData.logo" :width="48" :height="48" mode="aspectFill" />
      </yx-info>
      <yx-info label="应用描述" :value="detailData?.description" />
      <yx-info label="状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData?.status" />
      </yx-info>
      <yx-info label="访问令牌有效期" :value="`${detailData?.accessTokenValiditySeconds} 秒`" />
      <yx-info label="刷新令牌有效期" :value="`${detailData?.refreshTokenValiditySeconds} 秒`" />
      <yx-info label="授权类型" :value="detailData?.authorizedGrantTypes?.join(', ')" />
      <yx-info label="授权范围" :value="detailData?.scopes?.join(', ')" />
      <yx-info label="可重定向 URI" :value="detailData?.redirectUris?.join(', ')" />
      <yx-info label="自动授权范围" :value="detailData?.autoApproveScopes?.join(', ')" />
      <yx-info label="权限" :value="detailData?.authorities?.join(', ')" />
      <yx-info label="资源" :value="detailData?.resourceIds?.join(', ')" />
      <yx-info label="附加信息" :value="detailData?.additionalInformation" />
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>
  </yx-detail-page>
</template>
