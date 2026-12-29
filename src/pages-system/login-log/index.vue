<!-- 登录日志列表页 -->
<script lang="ts" setup>
import type { LoginLogPageReqVO, LoginLogRespVO } from '@/api/system/login-log'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { ref } from 'vue'

import { getLoginLogPage } from '@/api/system/login-log'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import SearchForm from './modules/search-form.vue'

definePage({
  style: {
    navigationBarTitleText: '登录日志 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<LoginLogPageReqVO>({})

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<LoginLogRespVO>(
  page => getLoginLogPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: LoginLogPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 查看登录日志详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/login-log/detail/index?id=${id}`,
  })
}
</script>

<template>
  <yx-list-page title="登录日志" paging @back="handleBack">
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
          icon="import" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="import" color="#e88a22" :title="String(item.username || '—')" :note="[item.userIp].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between gap-16rpx">
                <view class="yx-ink min-w-0 flex-1 truncate text-32rpx font-semibold">
                  {{ item.username }}
                </view>
                <view class="flex shrink-0 items-center gap-12rpx">
                  <dict-tag :type="DICT_TYPE.SYSTEM_LOGIN_TYPE" :value="item.logType" />
                  <dict-tag :type="DICT_TYPE.SYSTEM_LOGIN_RESULT" :value="item.result" />
                </view>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">登录地址：</text>
                <text class="line-clamp-1">{{ item.userIp }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">登录时间：</text>
                <text>{{ formatDateTime(item.createTime) }}</text>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>
  </yx-list-page>
</template>
