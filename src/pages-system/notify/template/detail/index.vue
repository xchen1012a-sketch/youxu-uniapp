<!-- 站内信模板详情页 -->
<script lang="ts" setup>
import type { NotifyTemplateRespVO } from '@/api/system/notify/template'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteNotifyTemplate, getNotifyTemplate } from '@/api/system/notify/template'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

import SendForm from './modules/send-form.vue'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '站内信模板详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const detailData = ref<NotifyTemplateRespVO>()
const deleting = ref(false)
const sendVisible = ref(false) // 发送测试站内信弹窗

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/notify/index')
}

/** 加载站内信模板详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getNotifyTemplate(id)
    return !!detailData.value
  })
}

/** 编辑站内信模板 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-system/notify/template/form/index?id=${id}`,
  })
}

/** 删除站内信模板 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该站内信模板吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteNotifyTemplate(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:notify-template:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 打开发送测试站内信弹窗 */
function handleSendTest() {
  sendVisible.value = true
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:notify-template:reload', getDetail)
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:notify-template:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="站内信模板详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['system:notify-template:update']) ? '编辑站内信模板' : ''"
    :can-delete="hasAccessByCodes(['system:notify-template:delete'])"
    :actions="hasAccessByCodes(['system:notify-template:send-notify']) ? [{ name: '发送测试', value: 'test' }] : []" @retry="getDetail"
    @back="handleBack" @primary="handleEdit"
    @delete="handleDelete" @select="handleSendTest"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="模板编号" :value="detailData?.id" />
      <yx-info label="模板名称" :value="detailData?.name" />
      <yx-info label="模板编码" :value="detailData?.code" />
      <yx-info label="发送人名称" :value="detailData?.nickname" />
      <yx-info label="模板类型">
        <dict-tag :type="DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE" :value="detailData?.type" />
      </yx-info>
      <yx-info label="状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData?.status" />
      </yx-info>
      <yx-info label="模板内容" :value="detailData?.content" />
      <yx-info label="备注" :value="detailData?.remark" />
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>

    <!-- 发送测试站内信弹窗 -->
    <SendForm v-model="sendVisible" :template="detailData" />
  </yx-detail-page>
</template>
