<!-- 定时任务详情页 -->
<script lang="ts" setup>
import type { JobRespVO } from '@/api/infra/job'
import { usePageRead } from '@/hooks/usePageRead'

import { onShow } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteJob, getJob, getJobNextTimes, triggerJob, updateJobStatus } from '@/api/infra/job'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { DICT_TYPE, InfraJobStatusEnum } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '定时任务详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const detailData = ref<JobRespVO>()
const nextTimes = ref<Date[]>([]) // 后续执行时间
const deleting = ref(false)
const moreActions = computed(() => {
  const actions = []
  // 执行一次权限
  if (hasAccessByCodes(['infra:job:trigger'])) {
    actions.push({ name: '执行一次', value: 'run' })
  }
  // 更新状态权限
  if (hasAccessByCodes(['infra:job:update'])) {
    const isRunning = detailData.value?.status === InfraJobStatusEnum.NORMAL
    actions.push({ name: isRunning ? '暂停任务' : '开启任务', value: 'update-status' })
  }
  // 查看调度日志权限
  if (hasAccessByCodes(['infra:job:query'])) {
    actions.push({ name: '调度日志', value: 'view-log' })
  }
  return actions
})

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/job/index')
}

/** 加载定时任务详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getJob(id)
    if (!detailData.value) return false
    nextTimes.value = await getJobNextTimes(id)
    return !!detailData.value
  })
}

/** 执行一次定时任务 */
async function handleRun() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要立即执行一次该任务吗？',
    })
  } catch {
    return
  }
  toast.loading('执行中...')
  try {
    await triggerJob(id)
  } finally {
    toast.close()
  }
  toast.success('执行成功')
}

/** 编辑定时任务 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-infra/job/job/form/index?id=${id}`,
  })
}

/** 删除定时任务 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该定时任务吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteJob(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('infra:job:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 更多操作 */
function handleMoreAction({ item }: { item: { value: string } }) {
  if (item.value === 'run') {
    return handleRun()
  } else if (item.value === 'update-status') {
    return handleUpdateStatus()
  } else if (item.value === 'view-log') {
    handleViewLog()
  }
}

/** 更新定时任务状态 */
async function handleUpdateStatus() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  const isRunning = detailData.value?.status === InfraJobStatusEnum.NORMAL
  const statusText = isRunning ? '暂停' : '开启'
  try {
    await dialog.confirm({
      title: '提示',
      msg: `确定要${statusText}该任务吗？`,
    })
  } catch {
    return
  }

  toast.loading(`正在${statusText}中...`)
  try {
    const newStatus = isRunning ? InfraJobStatusEnum.STOP : InfraJobStatusEnum.NORMAL
    await updateJobStatus(id, newStatus)
    // 静默刷新详情，避免 success 被 loading 覆盖
    detailData.value = await getJob(id)
  } finally {
    toast.close()
  }
  toast.success(`${statusText}成功`)
  uni.$emit('infra:job:reload')
}

/** 查看调度日志 */
function handleViewLog() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-infra/job/index?tab=log&jobId=${id}`,
  })
}

/** 初始化 */
onShow(getDetail)
</script>

<template>
  <yx-detail-page
    title="定时任务详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['infra:job:update']) ? '编辑定时任务' : ''"
    :can-delete="hasAccessByCodes(['infra:job:delete'])"
    :actions="moreActions" @retry="getDetail"
    @back="handleBack" @primary="handleEdit"
    @delete="handleDelete" @select="handleMoreAction"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="任务编号" :value="detailData?.id" />
      <yx-info label="任务名称" :value="detailData?.name" />
      <yx-info label="任务状态">
        <dict-tag :type="DICT_TYPE.INFRA_JOB_STATUS" :value="detailData?.status" />
      </yx-info>
      <yx-info label="处理器名称" :value="detailData?.handlerName" />
      <yx-info label="处理器参数" :value="detailData?.handlerParam" />
      <yx-info label="CRON 表达式" :value="detailData?.cronExpression" />
      <yx-info label="重试次数" :value="detailData?.retryCount" />
      <yx-info label="重试间隔" :value="detailData?.retryInterval != null ? `${detailData.retryInterval} ms` : ''" />
      <yx-info label="监控超时" :value="detailData?.monitorTimeout != null ? `${detailData.monitorTimeout} ms` : ''" />
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />

    <!-- 后续执行时间 -->
    </yx-section>
    <yx-section v-if="nextTimes.length > 0" title="后续执行时间">
      <yx-info v-for="(time, index) in nextTimes" :key="index" :label="`第 ${index + 1} 次`" :value="formatDateTime(time)" />
    </yx-section>
  </yx-detail-page>
</template>
