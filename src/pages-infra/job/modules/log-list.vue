<script lang="ts" setup>
import type { JobLogPageReqVO, JobLogRespVO } from '@/api/infra/job-log'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { ref, watch } from 'vue'

import { getJobLogPage } from '@/api/infra/job-log'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import SearchForm from './log-search-form.vue'

const props = defineProps<{
  jobId?: number
}>()

const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<JobLogPageReqVO>({})

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<JobLogRespVO>(
  page => getJobLogPage({ ...queryParams.value, jobId: queryParams.value.jobId || props.jobId, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: JobLogPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 查看调度日志详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-infra/job/log/detail/index?id=${id}`,
  })
}

watch(
  () => props.jobId,
  () => {
    queryParams.value.jobId = props.jobId
    if (props.jobId) {
      handleRefresh()
    }
  },
)
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
    <!-- 搜索 -->
    <SearchForm ref="searchBar" :job-id="jobId" @search="handleQuery" @reset="handleReset" />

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
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="clock-circle" color="#3378f6" :title="String(item.handlerName || '—')" :note="[item.jobId].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.handlerName }}
                </view>
                <dict-tag :type="DICT_TYPE.INFRA_JOB_LOG_STATUS" :value="item.status" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">任务编号：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.jobId }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">处理器参数：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.handlerParam }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">执行时长：</text>
                <text>{{ item.duration != null ? `${item.duration} ms` : '' }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">开始时间：</text>
                <text>{{ formatDateTime(item.beginTime) }}</text>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>
  </view>
</template>
