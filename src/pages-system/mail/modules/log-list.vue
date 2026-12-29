<script lang="ts" setup>
import type { MailLogPageReqVO, MailLogRespVO } from '@/api/system/mail/log'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { ref } from 'vue'

import { getMailLogPage } from '@/api/system/mail/log'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import SearchForm from './log-search-form.vue'

const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<MailLogPageReqVO>({})

/** 拼接收件邮箱 */
function formatMails(mails?: string[]) {
  return mails?.join('、')
}

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<MailLogRespVO>(
  page => getMailLogPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: MailLogPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 查看邮件日志详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/mail/log/detail/index?id=${id}`,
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
          icon="email" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="email" color="#3378f6" :title="String(item.templateTitle || '—')" :note="[item.fromMail].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.templateTitle }}
                </view>
                <dict-tag :type="DICT_TYPE.SYSTEM_MAIL_SEND_STATUS" :value="item.sendStatus" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">发送邮箱：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.fromMail }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">收件人：</text>
                <text class="min-w-0 flex-1 truncate">{{ formatMails(item.toMails) }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">发送时间：</text>
                <text>{{ formatDateTime(item.sendTime) }}</text>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>
  </view>
</template>
