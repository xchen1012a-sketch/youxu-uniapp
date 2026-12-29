<script lang="ts" setup>
import type { TenantPageReqVO, TenantRespVO } from '@/api/system/tenant'
import type { TenantPackageSimpleRespVO } from '@/api/system/tenant/package'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { onMounted, onUnmounted, ref } from 'vue'

import { getTenantPage } from '@/api/system/tenant'
import { getSimpleTenantPackageList } from '@/api/system/tenant/package'
import { useAccess } from '@/hooks/useAccess'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import TenantSearchForm from './tenant-search-form.vue'

const { hasAccessByCodes } = useAccess()
const searchBar = ref<InstanceType<typeof TenantSearchForm>>()
const queryParams = ref<TenantPageReqVO>({})
const packageList = ref<TenantPackageSimpleRespVO[]>([]) // 租户套餐精简列表，用于显示套餐名

/** 加载租户套餐精简列表 */
async function loadPackageList() {
  packageList.value = await getSimpleTenantPackageList()
}

/** 获取租户套餐名称 */
function getPackageName(packageId?: number) {
  if (packageId === 0) {
    return '系统租户'
  }
  const pkg = packageList.value.find(item => item.id === packageId)
  return pkg?.name
}

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<TenantRespVO>(
  page => getTenantPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: TenantPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 新增租户 */
function handleForm() {
  uni.navigateTo({
    url: '/pages-system/tenant/tenant/form/index',
  })
}

/** 查看租户详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/tenant/tenant/detail/index?id=${id}`,
  })
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:tenant:reload', handleRefresh)
  await loadPackageList()
})

/** 卸载 */
onUnmounted(() => {
  uni.$off('system:tenant:reload', handleRefresh)
})
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
    <!-- 搜索 -->
    <TenantSearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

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
          icon="store" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="store" color="#3378f6" :title="String(item.name || '—')" :note="[item.contactName].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.name }}
                </view>
                <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="item.status" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">联系人：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.contactName }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">租户套餐：</text>
                <text>{{ getPackageName(item.packageId) }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">联系手机：</text>
                <text>{{ item.contactMobile }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">账号额度：</text>
                <text>{{ item.accountCount }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">过期时间：</text>
                <text>{{ formatDateTime(item.expireTime) }}</text>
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
      v-if="hasAccessByCodes(['system:tenant:create'])"
      position="right-bottom"
      type="primary"
      :expandable="false"
      @click="handleForm"
    />
  </view>
</template>
