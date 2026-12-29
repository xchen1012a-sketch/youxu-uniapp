<!-- 短信渠道详情页 -->
<script lang="ts" setup>
import type { SmsChannelRespVO } from '@/api/system/sms/channel'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteSmsChannel, getSmsChannel } from '@/api/system/sms/channel'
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
    navigationBarTitleText: '短信渠道详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const dialog = useDialog()
const toast = useToast()
const detailData = ref<SmsChannelRespVO>()
const deleting = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/sms/index')
}

/** 加载短信渠道详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getSmsChannel(id)
    return !!detailData.value
  })
}

/** 编辑短信渠道 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-system/sms/channel/form/index?id=${id}`,
  })
}

/** 删除短信渠道 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该短信渠道吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteSmsChannel(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:sms-channel:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:sms-channel:reload', getDetail)
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:sms-channel:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="短信渠道详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['system:sms-channel:update']) ? '编辑短信渠道' : ''"
    :can-delete="hasAccessByCodes(['system:sms-channel:delete'])"
    @retry="getDetail" @back="handleBack"
    @primary="handleEdit" @delete="handleDelete"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="渠道编号" :value="detailData?.id" />
      <yx-info label="短信签名" :value="detailData?.signature" />
      <yx-info label="渠道编码">
        <dict-tag :type="DICT_TYPE.SYSTEM_SMS_CHANNEL_CODE" :value="detailData?.code" />
      </yx-info>
      <yx-info label="启用状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData?.status" />
      </yx-info>
      <yx-info label="短信 API 账号" :value="detailData?.apiKey" />
      <yx-info label="短信 API 密钥" :value="detailData?.apiSecret" />
      <yx-info label="回调 URL" :value="detailData?.callbackUrl" />
      <yx-info label="备注" :value="detailData?.remark" />
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>
  </yx-detail-page>
</template>
