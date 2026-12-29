<!-- API 错误日志详情页 -->
<script lang="ts" setup>
import type { ApiErrorLogRespVO } from '@/api/infra/api-error-log'
import { usePageRead } from '@/hooks/usePageRead'

import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { getApiErrorLog, updateApiErrorLogStatus } from '@/api/infra/api-error-log'
import { useAccess } from '@/hooks/useAccess'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE, InfraApiErrorLogProcessStatusEnum } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '错误日志详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const detailData = ref<ApiErrorLogRespVO>()
const processing = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/api-error-log/index')
}

/** 复制文本并提示 */
function handleCopyText(text?: string, title?: string) {
  if (!text) {
    return
  }
  uni.setClipboardData({
    data: text,
    success: () => {
      uni.hideToast()
      toast.success(`${title || '内容'}已复制`)
    },
  })
}

/** 加载 API 错误日志详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getApiErrorLog(id)
    return !!detailData.value
  })
}

/** 获取请求信息 */
function getRequestInfo() {
  if (detailData.value?.requestMethod && detailData.value?.requestUrl) {
    return `${detailData.value.requestMethod} ${detailData.value.requestUrl}`
  }
  return ''
}

/** 获取异常消息（优先根因消息） */
function getExceptionMessage() {
  return detailData.value?.exceptionRootCauseMessage || detailData.value?.exceptionMessage
}

/** 获取异常位置（类名:文件名:行号 方法名） */
function getExceptionLocation() {
  const data = detailData.value
  if (!data?.exceptionClassName) {
    return ''
  }
  return `${data.exceptionClassName}:${data.exceptionFileName}:${data.exceptionLineNumber}(${data.exceptionMethodName})`
}

/** 处理 API 错误日志 */
async function handleProcess(processStatus: number) {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  const statusText = processStatus === InfraApiErrorLogProcessStatusEnum.DONE ? '已处理' : '已忽略'
  try {
    await dialog.confirm({
      title: '提示',
      msg: `确定标记为${statusText}吗？`,
    })
  } catch {
    return
  }

  processing.value = true
  try {
    // 发起处理
    await updateApiErrorLogStatus(id, processStatus)
    detailData.value = await getApiErrorLog(id)
    toast.success('操作成功')
    uni.$emit('infra:api-error-log:reload')
  } finally {
    processing.value = false
  }
}

/** 初始化 */
onMounted(getDetail)
</script>

<template>
  <yx-detail-page
    title="错误日志详情" :state="loadState" :busy="processing" :primary="detailData?.processStatus === InfraApiErrorLogProcessStatusEnum.INIT && hasAccessByCodes(['infra:api-error-log:update-status']) ? '标记已处理' : ''"
    :actions="detailData?.processStatus === InfraApiErrorLogProcessStatusEnum.INIT && hasAccessByCodes(['infra:api-error-log:update-status']) ? [{ name: '忽略', value: 'ignore' }] : []" @retry="getDetail" @back="handleBack"
    @primary="handleProcess(InfraApiErrorLogProcessStatusEnum.DONE)" @select="handleProcess(InfraApiErrorLogProcessStatusEnum.IGNORE)"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="日志编号" :value="detailData?.id" />
      <yx-info label="链路追踪" :value="detailData?.traceId" />
      <yx-info label="应用名" :value="detailData?.applicationName" />
      <yx-info label="用户编号" :value="detailData?.userId" />
      <yx-info label="用户类型">
        <dict-tag :type="DICT_TYPE.USER_TYPE" :value="detailData?.userType" />
      </yx-info>
      <yx-info label="用户 IP" :value="detailData?.userIp" />
      <yx-info label="用户 UA" :value="detailData?.userAgent" />
      <yx-info label="请求信息" :value="getRequestInfo()" />
      <yx-info label="请求参数" link @click="handleCopyText(detailData?.requestParams, '请求参数')">
        <view class="break-all text-right">
          {{ detailData?.requestParams }}
        </view>
      </yx-info>
      <yx-info label="异常时间" :value="formatDateTime(detailData?.exceptionTime)" />
      <yx-info label="异常名" :value="detailData?.exceptionName" />
      <yx-info label="异常消息" link @click="handleCopyText(getExceptionMessage(), '异常消息')">
        <view class="break-all text-right">
          {{ getExceptionMessage() }}
        </view>
      </yx-info>
      <yx-info label="异常位置" link @click="handleCopyText(getExceptionLocation(), '异常位置')">
        <view class="break-all text-right">
          {{ getExceptionLocation() }}
        </view>
      </yx-info>
      <yx-info label="处理状态">
        <dict-tag :type="DICT_TYPE.INFRA_API_ERROR_LOG_PROCESS_STATUS" :value="detailData?.processStatus" />
      </yx-info>
      <yx-info v-if="detailData?.processUserId" label="处理人" :value="detailData.processUserId" />
      <yx-info v-if="detailData?.processTime" label="处理时间" :value="formatDateTime(detailData.processTime)" />
    </yx-section>

    <yx-section v-if="detailData?.exceptionStackTrace" title="异常堆栈">
      <view class="p-24rpx">
        <scroll-view scroll-y class="max-h-600rpx">
          <text class="yx-muted whitespace-pre-wrap break-all text-24rpx leading-relaxed">{{ detailData.exceptionStackTrace }}</text>
        </scroll-view>
      </view>
    </yx-section>
  </yx-detail-page>
</template>
