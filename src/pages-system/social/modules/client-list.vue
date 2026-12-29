<script lang="ts" setup>
import type { SocialClientPageReqVO, SocialClientRespVO } from '@/api/system/social/client'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { onMounted, onUnmounted, ref } from 'vue'

import { getSocialClientPage } from '@/api/system/social/client'
import { useAccess } from '@/hooks/useAccess'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import ClientSearchForm from './client-search-form.vue'

const { hasAccessByCodes } = useAccess()
const searchBar = ref<InstanceType<typeof ClientSearchForm>>()
const queryParams = ref<SocialClientPageReqVO>({})

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<SocialClientRespVO>(
  page => getSocialClientPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: SocialClientPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 新增三方应用 */
function handleForm() {
  uni.navigateTo({
    url: '/pages-system/social/client/form/index',
  })
}

/** 查看三方应用详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/social/client/detail/index?id=${id}`,
  })
}

/** 初始化 */
onMounted(() => {
  uni.$on('system:social-client:reload', handleRefresh)
})

/** 卸载 */
onUnmounted(() => {
  uni.$off('system:social-client:reload', handleRefresh)
})
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
    <!-- 搜索 -->
    <ClientSearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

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
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="share-alt" color="#119b88" :title="String(item.name || '—')" :note="[item.clientId].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.name }}
                </view>
                <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="item.status" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">三方平台：</text>
                <dict-tag :type="DICT_TYPE.SYSTEM_SOCIAL_TYPE" :value="item.socialType" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">用户类型：</text>
                <dict-tag :type="DICT_TYPE.USER_TYPE" :value="item.userType" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">应用编号：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.clientId }}</text>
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

    <!-- 新增按钮 -->
    <wd-fab
      v-if="hasAccessByCodes(['system:social-client:create'])"
      position="right-bottom"
      type="primary"
      :expandable="false"
      @click="handleForm"
    />
  </view>
</template>
