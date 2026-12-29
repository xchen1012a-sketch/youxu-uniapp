<!-- 调度日志详情页 -->
<script lang="ts" setup>
import type { JobLogRespVO } from '@/api/infra/job-log'
import { usePageRead } from '@/hooks/usePageRead'

import { onMounted, ref } from 'vue'

import { getJobLog } from '@/api/infra/job-log'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '调度日志详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const detailData = ref<JobLogRespVO>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/job/index')
}

/** 加载调度日志详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getJobLog(id)
    return !!detailData.value
  })
}

/** 初始化 */
onMounted(getDetail)
</script>

<template>
  <yx-detail-page
    title="调度日志详情" :state="loadState" @retry="getDetail" @back="handleBack"
  >
    <!-- 详情内容 -->
    <view>
      <yx-section title="基本信息">
        <yx-info label="日志编号" :value="detailData?.id" />
        <yx-info label="任务编号" :value="detailData?.jobId" />
        <yx-info label="处理器名称" :value="detailData?.handlerName" />
        <yx-info label="处理器参数" :value="detailData?.handlerParam" />
        <yx-info label="执行索引" :value="detailData?.executeIndex" />
        <yx-info label="执行状态">
          <dict-tag :type="DICT_TYPE.INFRA_JOB_LOG_STATUS" :value="detailData?.status" />
        </yx-info>
        <yx-info label="开始时间" :value="formatDateTime(detailData?.beginTime)" />
        <yx-info label="结束时间" :value="formatDateTime(detailData?.endTime)" />
        <yx-info label="执行时长" :value="detailData?.duration != null ? `${detailData.duration} ms` : ''" />
        <yx-info label="执行结果" :value="detailData?.result" />
        <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
      </yx-section>
    </view>
  </yx-detail-page>
</template>
