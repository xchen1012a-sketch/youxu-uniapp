<!-- 地区树表页 -->
<script lang="ts" setup>
import type { AreaNodeRespVO } from '@/api/system/area'
import { usePageRead } from '@/hooks/usePageRead'

import { computed, onMounted, ref } from 'vue'

import { getAreaTree } from '@/api/system/area'
import { navigateBackPlus } from '@/utils'
import { findChildren } from '@/utils/tree'

import Breadcrumb from './modules/breadcrumb.vue'
import IpQueryForm from './modules/ip-query-form.vue'

definePage({
  style: {
    navigationBarTitleText: '地区管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { loadState, readPage } = usePageRead()
const areaList = ref<AreaNodeRespVO[]>([]) // 地区树
const showIpQuery = ref(false)
const currentParentId = ref(0)
const currentList = computed(() => {
  if (currentParentId.value === 0) {
    return areaList.value
  }
  return findChildren(areaList.value, currentParentId.value)
}) // 当前层级的地区列表
const breadcrumbRef = ref<InstanceType<typeof Breadcrumb>>()

/** 返回上一层级或上一页 */
function handleBack() {
  if (!breadcrumbRef.value?.back()) {
    navigateBackPlus()
  }
}

/** 刷新列表 */
function handleRefresh() {
  return readPage(async () => {
    areaList.value = await getAreaTree()
    return true
  })
}

/** 进入下级地区层级 */
function handleEnterChildren(item: AreaNodeRespVO) {
  if (!item.children || item.children.length === 0) {
    return
  }
  breadcrumbRef.value?.enter({ id: item.id, name: item.name })
}

/** 打开 IP 查询弹窗 */
function handleOpenIpQuery() {
  showIpQuery.value = true
}

/** 初始化 */
onMounted(handleRefresh)
</script>

<template>
  <yx-list-page title="地区管理" @back="handleBack">
    <!-- 面包屑导航 -->
    <Breadcrumb ref="breadcrumbRef" v-model="currentParentId" />

    <!-- 列表 -->
    <view class="p-24rpx">
      <!-- 加载中 -->
      <yx-page-state v-if="loadState !== 'ready'" :state="loadState" @back="handleBack" @retry="handleRefresh" />
      <template v-else>
        <view v-if="currentList.length" class="yx-muted px-20rpx pb-24rpx text-26rpx">
          共 {{ currentList.length }} 项
        </view>
        <yx-section v-if="currentList.length" flush>
          <yx-row v-for="(item, i) in currentList" :key="item.id" :title="item.name" :note="`编码：${item.id}`" :divider="i > 0" :link="!!item.children?.length" strong @click="handleEnterChildren(item)">
            <template #leading>
              <yx-icon-tile name="location" :size="80" color="#119b88" />
            </template>
          </yx-row>
        </yx-section>
        <!-- 空状态 -->
        <yx-state v-if="!currentList.length" title="暂无地区数据" />
      </template>
    </view>

    <!-- IP 查询按钮 -->
    <wd-fab
      position="right-bottom"
      type="primary"
      :expandable="false"
      icon="search"
      @click="handleOpenIpQuery"
    />

    <!-- IP 查询弹窗 -->
    <IpQueryForm v-model="showIpQuery" />
  </yx-list-page>
</template>
