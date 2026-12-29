<script lang="ts" setup>
import type { SocialUserPageReqVO, SocialUserRespVO } from '@/api/system/social/user'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { ref } from 'vue'

import { getSocialUserPage } from '@/api/system/social/user'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import UserSearchForm from './user-search-form.vue'

const searchBar = ref<InstanceType<typeof UserSearchForm>>()
const queryParams = ref<SocialUserPageReqVO>({})

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<SocialUserRespVO>(
  page => getSocialUserPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: SocialUserPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 查看三方用户详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/social/user/detail/index?id=${id}`,
  })
}
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
    <!-- 搜索 -->
    <UserSearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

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
          icon="share-alt" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="share-alt" color="#119b88" :title="String(item.nickname || '—')" :note="[`编号 ${item.id}`].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.nickname }}
                </view>
                <dict-tag :type="DICT_TYPE.SYSTEM_SOCIAL_TYPE" :value="item.type" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">社交 openid：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.openid }}</text>
              </view>
              <view v-if="item.avatar" class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">头像：</text>
                <wd-img :src="item.avatar" width="60rpx" height="60rpx" mode="aspectFill" round enable-preview />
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
