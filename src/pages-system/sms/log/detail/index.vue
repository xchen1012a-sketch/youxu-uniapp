<!-- 短信日志详情页 -->
<script lang="ts" setup>
import type { SmsLogRespVO } from '@/api/system/sms/log'
import { usePageRead } from '@/hooks/usePageRead'

import { onMounted, ref } from 'vue'

import { getSmsLog } from '@/api/system/sms/log'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '短信日志详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const detailData = ref<SmsLogRespVO>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/sms/index')
}

/** 加载短信日志详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getSmsLog(id)
    return !!detailData.value
  })
}

/** 初始化 */
onMounted(getDetail)
</script>

<template>
  <yx-detail-page
    title="短信日志详情" :state="loadState" @retry="getDetail" @back="handleBack"
  >
    <!-- 详情内容 -->
    <view>
      <yx-section title="基本信息">
        <yx-info label="日志编号" :value="detailData?.id" />
        <yx-info label="用户类型">
          <dict-tag :type="DICT_TYPE.USER_TYPE" :value="detailData?.userType" />
        </yx-info>
        <yx-info label="用户编号" :value="detailData?.userId" />
        <yx-info label="手机号" :value="detailData?.mobile" />
        <yx-info label="短信渠道">
          <dict-tag :type="DICT_TYPE.SYSTEM_SMS_CHANNEL_CODE" :value="detailData?.channelCode" />
        </yx-info>
        <yx-info label="模板编号" :value="detailData?.templateId" />
        <yx-info label="模板编码" :value="detailData?.templateCode" />
        <yx-info label="模板类型">
          <dict-tag :type="DICT_TYPE.SYSTEM_SMS_TEMPLATE_TYPE" :value="detailData?.templateType" />
        </yx-info>
        <yx-info label="短信内容" :value="detailData?.templateContent" />
        <yx-info label="发送状态">
          <dict-tag :type="DICT_TYPE.SYSTEM_SMS_SEND_STATUS" :value="detailData?.sendStatus" />
        </yx-info>
        <yx-info label="发送时间" :value="formatDateTime(detailData?.sendTime)" />
        <yx-info label="API 发送编码" :value="detailData?.apiSendCode" />
        <yx-info label="API 发送消息" :value="detailData?.apiSendMsg" />
        <yx-info label="接收状态">
          <dict-tag :type="DICT_TYPE.SYSTEM_SMS_RECEIVE_STATUS" :value="detailData?.receiveStatus" />
        </yx-info>
        <yx-info label="接收时间" :value="formatDateTime(detailData?.receiveTime)" />
        <yx-info label="API 接收编码" :value="detailData?.apiReceiveCode" />
        <yx-info label="API 接收消息" :value="detailData?.apiReceiveMsg" />
        <yx-info label="API 请求 ID" :value="detailData?.apiRequestId" />
        <yx-info label="API 序列号" :value="detailData?.apiSerialNo" />
        <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
      </yx-section>
    </view>
  </yx-detail-page>
</template>
