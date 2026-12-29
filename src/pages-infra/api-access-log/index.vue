<!-- API 访问日志列表页 -->
<script lang="ts" setup>
import type { ApiAccessLogPageReqVO, ApiAccessLogRespVO } from '@/api/infra/api-access-log'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { ref } from 'vue'

import { getApiAccessLogPage } from '@/api/infra/api-access-log'
import { navigateBackPlus } from '@/utils'
import { formatDateTime } from '@/utils/date'

import SearchForm from './modules/search-form.vue'

definePage({
  style: {
    navigationBarTitleText: 'API 访问日志 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<ApiAccessLogPageReqVO>({})

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<ApiAccessLogRespVO>(
  page => getApiAccessLogPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: ApiAccessLogPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 查看 API 访问日志详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-infra/api-access-log/detail/index?id=${id}`,
  })
}
</script>

<template>
  <yx-list-page title="API 访问日志" paging @back="handleBack">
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
          icon="list" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="list" color="#3378f6" :title="String(item.requestUrl || '—')" :note="[item.requestMethod, item.applicationName].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between gap-16rpx">
                <view class="yx-ink min-w-0 flex-1 truncate text-28rpx font-semibold">
                  {{ item.requestMethod }} {{ item.requestUrl }}
                </view>
                <view class="flex-shrink-0">
                  <wd-tag v-if="item.resultCode === 0" type="success" variant="plain">
                    成功
                  </wd-tag>
                  <wd-tag v-else type="danger" variant="plain">
                    失败
                  </wd-tag>
                </view>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-26rpx">
                <text class="yx-secondary mr-8rpx">应用名：</text>
                <text>{{ item.applicationName }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-26rpx">
                <text class="yx-secondary mr-8rpx">用户编号：</text>
                <text>{{ item.userId }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-26rpx">
                <text class="yx-secondary mr-8rpx">执行时长：</text>
                <text>{{ item.duration }} ms</text>
              </view>
              <view v-if="item.operateName" class="yx-muted mb-12rpx flex items-center text-26rpx">
                <text class="yx-secondary mr-8rpx">操作名：</text>
                <text class="line-clamp-1">{{ item.operateName }}</text>
              </view>
              <view class="yx-secondary flex items-center text-24rpx">
                <text>{{ formatDateTime(item.beginTime) }}</text>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>
  </yx-list-page>
</template>
