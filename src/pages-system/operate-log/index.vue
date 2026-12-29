<!-- 操作日志列表页 -->
<script lang="ts" setup>
import type { OperateLogPageReqVO, OperateLogRespVO } from '@/api/system/operate-log'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { ref } from 'vue'

import { getOperateLogPage } from '@/api/system/operate-log'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import SearchForm from './modules/search-form.vue'

definePage({
  style: {
    navigationBarTitleText: '操作日志管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<OperateLogPageReqVO>({})

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<OperateLogRespVO>(
  page => getOperateLogPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: OperateLogPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 查看操作日志详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/operate-log/detail/index?id=${id}`,
  })
}
</script>

<template>
  <yx-list-page title="操作日志管理" paging @back="handleBack">
    <!-- 搜索 -->
    <SearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

    <!-- 操作日志列表 -->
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
          icon="history" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="history" color="#8356ed" :title="String(item.type || '—')" :note="[item.subType, item.userName].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.type }} / {{ item.subType }}
                </view>
                <dict-tag :type="DICT_TYPE.USER_TYPE" :value="item.userType" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">操作人：</text>
                <text class="line-clamp-1">{{ item.userName }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">操作内容：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.action }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">操作时间：</text>
                <text class="line-clamp-1">{{ formatDateTime(item.createTime) }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">业务编号：</text>
                <text class="line-clamp-1">{{ item.bizId }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">操作 IP：</text>
                <text class="line-clamp-1">{{ item.userIp }}</text>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>
  </yx-list-page>
</template>
