<script lang="ts" setup>
import type { NotifyMessagePageReqVO, NotifyMessageRespVO } from '@/api/system/notify/message'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { ref } from 'vue'

import { getNotifyMessagePage } from '@/api/system/notify/message'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import MessageSearchForm from './message-search-form.vue'

const searchBar = ref<InstanceType<typeof MessageSearchForm>>()
const queryParams = ref<NotifyMessagePageReqVO>({})

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<NotifyMessageRespVO>(
  page => getNotifyMessagePage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: NotifyMessagePageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 查看站内信详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/notify/message/detail/index?id=${id}`,
  })
}

/** 格式化模版参数 */
function formatTemplateParams(params: any) {
  if (!params) {
    return ''
  }
  try {
    return typeof params === 'string' ? params : JSON.stringify(params)
  } catch {
    return ''
  }
}
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
    <!-- 搜索 -->
    <MessageSearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

    <!-- 消息列表 -->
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
          icon="message" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="message" color="#8356ed" :title="String(item.templateNickname || '—')" :note="[item.templateCode].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.templateNickname }}
                </view>
                <dict-tag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="item.readStatus" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">用户类型：</text>
                <dict-tag :type="DICT_TYPE.USER_TYPE" :value="item.userType" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">用户编号：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.userId }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">模板编码：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.templateCode }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">模版类型：</text>
                <dict-tag :type="DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE" :value="item.templateType" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">模版内容：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.templateContent }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">模版参数：</text>
                <text class="min-w-0 flex-1 truncate">{{ formatTemplateParams(item.templateParams) }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">阅读时间：</text>
                <text>{{ formatDateTime(item.readTime) }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">创建时间：</text>
                <text>{{ formatDateTime(item.createTime) }}</text>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>
  </view>
</template>
