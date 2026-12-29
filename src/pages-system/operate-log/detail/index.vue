<!-- 操作日志详情页 -->
<script lang="ts" setup>
import type { OperateLogRespVO } from '@/api/system/operate-log'
import { usePageRead } from '@/hooks/usePageRead'

import { onMounted, ref } from 'vue'

import { getOperateLog } from '@/api/system/operate-log'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '操作日志详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const detailData = ref<OperateLogRespVO>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/operate-log/index')
}

/** 加载操作日志详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getOperateLog(id)
    return !!detailData.value
  })
}

/** 初始化 */
onMounted(getDetail)
</script>

<template>
  <yx-detail-page
    title="操作日志详情" :state="loadState" @retry="getDetail" @back="handleBack"
  >
    <!-- 详情内容 -->
    <view>
      <yx-section title="基本信息">
        <yx-info label="日志编号" :value="detailData?.id" />
        <yx-info v-if="detailData?.traceId" label="链路追踪" :value="detailData.traceId" />
        <yx-info label="操作人编号" :value="detailData?.userId" />
        <yx-info label="操作人类型">
          <dict-tag :type="DICT_TYPE.USER_TYPE" :value="detailData?.userType" />
        </yx-info>
        <yx-info label="操作人名字" :value="detailData?.userName" />
        <yx-info label="操作人 IP" :value="detailData?.userIp" />
        <yx-info label="操作人 UA" :value="detailData?.userAgent" />
        <yx-info label="操作模块" :value="detailData?.type" />
        <yx-info label="操作名" :value="detailData?.subType" />
        <yx-info label="操作内容" :value="detailData?.action" />
        <yx-info v-if="detailData?.extra" label="操作拓展参数" :value="detailData.extra" />
        <yx-info label="请求 URL">
          <text v-if="detailData?.requestMethod && detailData?.requestUrl">
            {{ detailData.requestMethod }} {{ detailData.requestUrl }}
          </text>
        </yx-info>
        <yx-info label="操作时间" :value="formatDateTime(detailData?.createTime)" />
        <yx-info label="业务编号" :value="detailData?.bizId" />
      </yx-section>
    </view>
  </yx-detail-page>
</template>
