<!-- API 错误日志列表页 -->
<script lang="ts" setup>
import type { ApiErrorLogPageReqVO, ApiErrorLogRespVO } from '@/api/infra/api-error-log'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { getApiErrorLogPage } from '@/api/infra/api-error-log'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import SearchForm from './modules/search-form.vue'

definePage({
  style: {
    navigationBarTitleText: 'API 错误日志 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<ApiErrorLogPageReqVO>({})

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<ApiErrorLogRespVO>(
  page => getApiErrorLogPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: ApiErrorLogPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 查看 API 错误日志详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-infra/api-error-log/detail/index?id=${id}`,
  })
}

/** 初始化 */
onMounted(() => {
  uni.$on('infra:api-error-log:reload', handleRefresh)
})

/** 卸载 */
onUnload(() => {
  uni.$off('infra:api-error-log:reload', handleRefresh)
})
</script>

<template>
  <yx-list-page title="API 错误日志" paging @back="handleBack">
    <!-- 搜索 -->
    <SearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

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
          icon="exclamation-circle" empty="暂无错误日志" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="exclamation-circle" color="#e6586b" :title="String(item.exceptionName || '—')" :note="[item.requestUrl].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink line-clamp-1 mr-16rpx flex-1 text-28rpx font-semibold">
                  {{ item.exceptionName }}
                </view>
                <dict-tag :type="DICT_TYPE.INFRA_API_ERROR_LOG_PROCESS_STATUS" :value="item.processStatus" />
              </view>
              <view class="yx-muted mb-12rpx flex text-26rpx">
                <text class="yx-secondary mr-8rpx flex-shrink-0">请求：</text>
                <text class="line-clamp-2 break-all">{{ item.requestMethod }} {{ item.requestUrl }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-26rpx">
                <text class="yx-secondary mr-8rpx">应用名：</text>
                <text>{{ item.applicationName }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-26rpx">
                <text class="yx-secondary mr-8rpx">用户编号：</text>
                <text>{{ item.userId }}</text>
              </view>
              <view class="yx-secondary flex items-center text-24rpx">
                <text>{{ formatDateTime(item.exceptionTime) }}</text>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>
  </yx-list-page>
</template>
