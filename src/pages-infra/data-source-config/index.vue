<!-- 数据源配置列表页 -->
<script lang="ts" setup>
import type { DataSourceConfigRespVO } from '@/api/infra/data-source-config'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { getDataSourceConfigList } from '@/api/infra/data-source-config'
import { useAccess } from '@/hooks/useAccess'
import { navigateBackPlus } from '@/utils'
import { formatDateTime } from '@/utils/date'

definePage({
  style: {
    navigationBarTitleText: '数据源配置管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const list = ref<DataSourceConfigRespVO[]>([])
const { loadState, readPage } = usePageRead()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

/** 刷新列表 */
function handleRefresh() {
  return readPage(async () => {
    list.value = await getDataSourceConfigList()
    return true
  })
}

/** 新增数据源配置 */
function handleForm() {
  uni.navigateTo({
    url: '/pages-infra/data-source-config/form/index',
  })
}

/** 查看数据源配置详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-infra/data-source-config/detail/index?id=${id}`,
  })
}

/** 初始化 */
onMounted(() => {
  handleRefresh()
  uni.$on('infra:data-source-config:reload', handleRefresh)
})

/** 卸载 */
onUnload(() => {
  uni.$off('infra:data-source-config:reload', handleRefresh)
})
</script>

<template>
  <yx-list-page title="数据源配置管理" @back="handleBack">
    <template #right>
      <view v-if="hasAccessByCodes(['infra:data-source-config:create'])" class="yx-link px-24rpx" @click="handleForm">
        新增
      </view>
    </template>

    <!-- 列表 -->
    <yx-page-state v-if="loadState !== 'ready'" :state="loadState" @back="handleBack" @retry="handleRefresh" />
    <template v-else-if="list.length">
      <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
        共 {{ list.length }} 项
      </view>
      <yx-section>
        <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="storage" color="#e88a22" :title="String(item.name || '—')" :note="[item.username].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
          <view class="p-24rpx">
            <view class="mb-16rpx flex items-center justify-between">
              <view class="yx-ink text-32rpx font-semibold">
                {{ item.name }}
              </view>
              <view v-if="item.id === 0" class="yx-accent rounded-4rpx bg-[var(--yx-tint)] px-12rpx py-4rpx text-24rpx">
                主数据源
              </view>
            </view>
            <view class="yx-muted mb-12rpx flex items-center text-28rpx">
              <text class="yx-secondary mr-8rpx shrink-0">主键编号：</text>
              <text class="min-w-0 flex-1 truncate">{{ item.id }}</text>
            </view>
            <view class="yx-muted mb-12rpx flex items-center text-28rpx">
              <text class="yx-secondary mr-8rpx">数据源连接：</text>
              <text class="min-w-0 flex-1 truncate">{{ item.url }}</text>
            </view>
            <view class="yx-muted mb-12rpx flex items-center text-28rpx">
              <text class="yx-secondary mr-8rpx">用户名：</text>
              <text>{{ item.username }}</text>
            </view>
            <view class="yx-muted mb-12rpx flex items-center text-28rpx">
              <text class="yx-secondary mr-8rpx">创建时间：</text>
              <text>{{ formatDateTime(item.createTime) }}</text>
            </view>
          </view>
        </yx-record-row>
      </yx-section>
    </template>

    <!-- 空状态 -->
    <yx-state v-else title="暂无数据源配置" />
  </yx-list-page>
</template>
