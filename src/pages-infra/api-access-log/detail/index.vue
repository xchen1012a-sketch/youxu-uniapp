<!-- API 访问日志详情页 -->
<script lang="ts" setup>
import type { ApiAccessLogRespVO } from '@/api/infra/api-access-log'
import { usePageRead } from '@/hooks/usePageRead'

import { onMounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { getApiAccessLog } from '@/api/infra/api-access-log'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '访问日志详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const detailData = ref<ApiAccessLogRespVO>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/api-access-log/index')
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

/** 加载 API 访问日志详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getApiAccessLog(id)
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

/** 获取请求时间范围 */
function getRequestTimeRange() {
  if (detailData.value?.beginTime && detailData.value?.endTime) {
    return `${formatDateTime(detailData.value.beginTime)} 至 ${formatDateTime(detailData.value.endTime)}`
  }
  return ''
}

/** 初始化 */
onMounted(getDetail)
</script>

<template>
  <yx-detail-page
    title="访问日志详情" :state="loadState" @retry="getDetail" @back="handleBack"
  >
    <!-- 详情内容 -->
    <view>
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
        <yx-info label="请求结果" link @click="handleCopyText(detailData?.responseBody, '请求结果')">
          <view class="break-all text-right">
            {{ detailData?.responseBody }}
          </view>
        </yx-info>
        <yx-info label="请求时间" :value="getRequestTimeRange()" />
        <yx-info label="请求耗时" :value="detailData?.duration !== undefined ? `${detailData.duration} ms` : ''" />
        <yx-info label="操作结果">
          <template v-if="detailData?.resultCode === 0">
            <wd-tag type="success" variant="plain">
              正常
            </wd-tag>
          </template>
          <template v-else-if="detailData?.resultCode">
            <text>失败 | {{ detailData.resultCode }} | {{ detailData.resultMsg }}</text>
          </template>
        </yx-info>
        <yx-info label="操作模块" :value="detailData?.operateModule" />
        <yx-info label="操作名" :value="detailData?.operateName" />
        <yx-info label="操作类型">
          <dict-tag :type="DICT_TYPE.INFRA_OPERATE_TYPE" :value="detailData?.operateType" />
        </yx-info>
      </yx-section>
    </view>
  </yx-detail-page>
</template>
