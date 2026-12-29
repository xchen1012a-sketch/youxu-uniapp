<script lang="ts" setup>
import type { SmsLogPageReqVO, SmsLogRespVO } from '@/api/system/sms/log'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { ref } from 'vue'

import { getSmsLogPage } from '@/api/system/sms/log'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import SearchForm from './log-search-form.vue'

const props = defineProps<{
  active?: boolean
}>()

const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<SmsLogPageReqVO>({})

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<SmsLogRespVO>(
  page => getSmsLogPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: SmsLogPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 查看短信日志详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/sms/log/detail/index?id=${id}`,
  })
}
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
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
          icon="message" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="message" color="#119b88" :title="String(item.mobile || '—')" :note="[item.channelCode].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.mobile }}
                </view>
                <dict-tag :type="DICT_TYPE.SYSTEM_SMS_SEND_STATUS" :value="item.sendStatus" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">用户类型：</text>
                <dict-tag :type="DICT_TYPE.USER_TYPE" :value="item.userType" />
                <text v-if="item.userId != null" class="ml-8rpx">（{{ item.userId }}）</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">短信渠道：</text>
                <dict-tag :type="DICT_TYPE.SYSTEM_SMS_CHANNEL_CODE" :value="item.channelCode" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">短信类型：</text>
                <dict-tag :type="DICT_TYPE.SYSTEM_SMS_TEMPLATE_TYPE" :value="item.templateType" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">短信内容：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.templateContent }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">接收状态：</text>
                <dict-tag :type="DICT_TYPE.SYSTEM_SMS_RECEIVE_STATUS" :value="item.receiveStatus" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">发送时间：</text>
                <text>{{ formatDateTime(item.sendTime) }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">接收时间：</text>
                <text>{{ formatDateTime(item.receiveTime) }}</text>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>
  </view>
</template>
