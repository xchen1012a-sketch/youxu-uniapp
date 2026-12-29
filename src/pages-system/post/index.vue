<!-- 岗位列表页 -->
<script lang="ts" setup>
import type { PostPageReqVO, PostRespVO } from '@/api/system/post'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { getPostPage } from '@/api/system/post'
import { useAccess } from '@/hooks/useAccess'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'

import SearchForm from './modules/search-form.vue'

definePage({
  style: {
    navigationBarTitleText: '岗位管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<PostPageReqVO>({})

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<PostRespVO>(
  page => getPostPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: PostPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 新增岗位 */
function handleForm() {
  uni.navigateTo({
    url: '/pages-system/post/form/index',
  })
}

/** 查看岗位详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/post/detail/index?id=${id}`,
  })
}

/** 初始化 */
onMounted(() => {
  uni.$on('system:post:reload', handleRefresh)
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:post:reload', handleRefresh)
})
</script>

<template>
  <yx-list-page title="岗位管理" paging @back="handleBack">
    <template #right>
      <view v-if="hasAccessByCodes(['system:post:create'])" class="yx-link px-24rpx" @click="handleForm">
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
          icon="idcard" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="idcard" color="#e88a22" :title="String(item.name || '—')" :note="[item.code, item.remark].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.name }}
                </view>
                <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="item.status" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">岗位编码：</text>
                <text>{{ item.code }}</text>
              </view>
              <view v-if="item.remark" class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">备注：</text>
                <text class="line-clamp-1">{{ item.remark }}</text>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>
  </yx-list-page>
</template>
