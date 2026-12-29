<!-- 参数配置列表页 -->
<script lang="ts" setup>
import type { ConfigPageReqVO, ConfigRespVO } from '@/api/infra/config'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { getConfigPage } from '@/api/infra/config'
import { useAccess } from '@/hooks/useAccess'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import SearchForm from './modules/search-form.vue'

definePage({
  style: {
    navigationBarTitleText: '参数配置管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<ConfigPageReqVO>({})

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<ConfigRespVO>(
  page => getConfigPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: ConfigPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 新增参数配置 */
function handleForm() {
  uni.navigateTo({
    url: '/pages-infra/config/form/index',
  })
}

/** 查看参数配置详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-infra/config/detail/index?id=${id}`,
  })
}

/** 初始化 */
onMounted(() => {
  uni.$on('infra:config:reload', handleRefresh)
})

/** 卸载 */
onUnload(() => {
  uni.$off('infra:config:reload', handleRefresh)
})
</script>

<template>
  <yx-list-page title="参数配置管理" paging @back="handleBack">
    <template #right>
      <view v-if="hasAccessByCodes(['infra:config:create'])" class="yx-link px-24rpx" @click="handleForm">
        新增
      </view>
    </template>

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
          icon="settings" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="settings" color="#119b88" :title="String(item.name || '—')" :note="[item.key].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.name }}
                </view>
                <dict-tag :type="DICT_TYPE.INFRA_CONFIG_TYPE" :value="item.type" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">参数分类：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.category }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">参数键名：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.key }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">参数键值：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.value }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">是否可见：</text>
                <dict-tag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="item.visible" />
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
  </yx-list-page>
</template>
