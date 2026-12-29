<!-- 邮件日志详情页 -->
<script lang="ts" setup>
import type { MailLogRespVO } from '@/api/system/mail/log'
import { usePageRead } from '@/hooks/usePageRead'

import { onMounted, ref } from 'vue'

import { getMailLog } from '@/api/system/mail/log'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '邮件日志详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const detailData = ref<MailLogRespVO>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/mail/index')
}

/** 拼接收件、抄送、密送邮箱 */
function formatReceiveInfo(data?: MailLogRespVO) {
  if (!data) {
    return ''
  }
  const lines: string[] = []
  if (data.toMails && data.toMails.length > 0) {
    lines.push(`收件：${data.toMails.join('、')}`)
  }
  if (data.ccMails && data.ccMails.length > 0) {
    lines.push(`抄送：${data.ccMails.join('、')}`)
  }
  if (data.bccMails && data.bccMails.length > 0) {
    lines.push(`密送：${data.bccMails.join('、')}`)
  }
  return lines.join('；')
}

/** 格式化邮件参数 */
function formatTemplateParams(params: any) {
  if (!params) {
    return ''
  }
  try {
    return typeof params === 'string' ? params : JSON.stringify(params)
  } catch {
    return ''
  }
}

/** 加载邮件日志详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getMailLog(id)
    return !!detailData.value
  })
}

/** 初始化 */
onMounted(getDetail)
</script>

<template>
  <yx-detail-page
    title="邮件日志详情" :state="loadState" @retry="getDetail" @back="handleBack"
  >
    <!-- 详情内容 -->
    <view>
      <yx-section title="基本信息">
        <yx-info label="日志编号" :value="detailData?.id" />
        <yx-info label="发送邮箱" :value="detailData?.fromMail" />
        <yx-info label="接收信息" :value="formatReceiveInfo(detailData)" />
        <yx-info label="模板编号" :value="detailData?.templateId" />
        <yx-info label="模板编码" :value="detailData?.templateCode" />
        <yx-info label="模版发送人名称" :value="detailData?.templateNickname" />
        <yx-info label="邮件标题" :value="detailData?.templateTitle" />
        <yx-info label="邮件内容">
          <yx-rich-text :content="detailData?.templateContent" />
        </yx-info>
        <yx-info label="邮件参数" :value="formatTemplateParams(detailData?.templateParams)" />
        <yx-info label="发送状态">
          <dict-tag :type="DICT_TYPE.SYSTEM_MAIL_SEND_STATUS" :value="detailData?.sendStatus" />
        </yx-info>
        <yx-info label="发送时间" :value="formatDateTime(detailData?.sendTime)" />
        <yx-info label="发送消息编号" :value="detailData?.sendMessageId" />
        <yx-info label="发送异常" :value="detailData?.sendException" />
        <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
      </yx-section>
    </view>
  </yx-detail-page>
</template>
