<script lang="ts" setup>
import type { JobPageReqVO, JobRespVO } from '@/api/infra/job'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { onMounted, onUnmounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { getJobPage, syncJob } from '@/api/infra/job'
import { useAccess } from '@/hooks/useAccess'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import SearchForm from './job-search-form.vue'

const emit = defineEmits<{
  viewLog: [jobId: number]
}>()

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<JobPageReqVO>({})
const syncing = ref(false)

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<JobRespVO>(
  page => getJobPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: JobPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 新增定时任务 */
function handleForm() {
  uni.navigateTo({
    url: '/pages-infra/job/job/form/index',
  })
}

/** 查看定时任务详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-infra/job/job/detail/index?id=${id}`,
  })
}

/** 查看调度日志 */
function handleViewLog(item: JobRespVO) {
  emit('viewLog', item.id)
}

/** 同步任务 */
async function handleSync() {
  syncing.value = true
  try {
    await syncJob()
    toast.success('同步成功')
    handleRefresh()
  } finally {
    syncing.value = false
  }
}

/** 初始化 */
onMounted(() => {
  uni.$on('infra:job:reload', handleRefresh)
})

/** 卸载 */
onUnmounted(() => {
  uni.$off('infra:job:reload', handleRefresh)
})
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
    <!-- 搜索 -->
    <SearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

    <!-- 同步任务 -->
    <view v-if="hasAccessByCodes(['infra:job:create'])" class="yx-surface flex justify-end px-24rpx py-16rpx">
      <wd-button type="success" size="small" :loading="syncing" @click="handleSync">
        同步任务
      </wd-button>
    </view>

    <!-- 列表 -->
    <z-paging
      ref="pagingRef"
      v-model="list"
      :fixed="false"
      class="min-h-0 flex-1"
      :default-page-size="10"
      :refresher-enabled="true"
      :inside-more="true"
      :loading-more-default-as-loading="true"
      @query="queryList"
    >
      <template #empty="{ isLoadFailed }">
        <yx-list-empty
          icon="clock-circle" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="clock-circle" color="#3378f6" :title="String(item.name || '—')" :note="[item.cronExpression].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.name }}
                </view>
                <dict-tag :type="DICT_TYPE.INFRA_JOB_STATUS" :value="item.status" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">处理器名称：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.handlerName }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">处理器参数：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.handlerParam }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">CRON 表达式：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.cronExpression }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">创建时间：</text>
                <text>{{ formatDateTime(item.createTime) }}</text>
              </view>
              <!-- 查看日志按钮 -->
              <view class="flex justify-end -mt-8">
                <wd-button size="small" type="info" @click.stop="handleViewLog(item)">
                  调度日志
                </wd-button>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>

    <!-- 新增按钮 -->
    <wd-fab
      v-if="hasAccessByCodes(['infra:job:create'])"
      position="right-bottom"
      type="primary"
      :expandable="false"
      @click="handleForm"
    />
  </view>
</template>
