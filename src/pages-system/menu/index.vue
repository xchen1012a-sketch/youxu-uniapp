<!-- 菜单树表页 -->
<script lang="ts" setup>
import type { MenuListReqVO, MenuRespVO } from '@/api/system/menu'
import { usePageRead } from '@/hooks/usePageRead'
import { hasFilter } from '@/utils/view-state'

import { onUnload } from '@dcloudio/uni-app'
import { computed, onMounted, ref } from 'vue'

import { getMenuList } from '@/api/system/menu'
import { useAccess } from '@/hooks/useAccess'
import { navigateBackPlus } from '@/utils'
import { SystemMenuTypeEnum } from '@/utils/constants'
import { findChildren, handleTree } from '@/utils/tree'

import Breadcrumb from './modules/breadcrumb.vue'
import SearchForm from './modules/search-form.vue'

definePage({
  style: {
    navigationBarTitleText: '菜单管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const { loadState, readPage } = usePageRead()
const searchBar = ref<InstanceType<typeof SearchForm>>()
const list = ref<MenuRespVO[]>([])
const queryParams = ref<MenuListReqVO>({})
const currentParentId = ref(0)
const currentList = computed(() => {
  if (currentParentId.value === 0) {
    return list.value
  }
  return findChildren(list.value, currentParentId.value)
}) // 当前层级的菜单列表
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
    const data = await getMenuList(queryParams.value)
    list.value = handleTree(data)
    return true
  })
}

/** 搜索列表 */
function handleQuery(data?: MenuListReqVO) {
  queryParams.value = { ...data }
  breadcrumbRef.value?.reset()
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 新增菜单 */
function handleForm() {
  const parentId = currentParentId.value
  uni.navigateTo({
    url: parentId === 0 ? '/pages-system/menu/form/index' : `/pages-system/menu/form/index?parentId=${parentId}`,
  })
}

/** 查看菜单详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/menu/detail/index?id=${id}`,
  })
}

/** 进入子菜单层级 */
function handleEnterChildren(item: MenuRespVO) {
  breadcrumbRef.value?.enter({ id: item.id, name: item.name })
}

/** 获取菜单类型图标 */
function getTypeIcon(type: number): string {
  switch (type) {
    case SystemMenuTypeEnum.DIR:
      return 'folder'
    case SystemMenuTypeEnum.MENU:
      return 'read'
    case SystemMenuTypeEnum.BUTTON:
      return 'tips'
    default:
      return 'folder'
  }
}

/** 菜单描述 */
function getTypeDesc(item: MenuRespVO): string {
  switch (item.type) {
    case SystemMenuTypeEnum.DIR:
      return `路由：${item.path}`
    case SystemMenuTypeEnum.MENU:
      return `路由：${item.path}`
    case SystemMenuTypeEnum.BUTTON:
      return `权限：${item.permission}`
    default:
      return ''
  }
}

/** 初始化 */
onMounted(() => {
  uni.$on('system:menu:reload', handleRefresh)
  handleRefresh()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:menu:reload', handleRefresh)
})
</script>

<template>
  <yx-list-page title="菜单管理" @back="handleBack">
    <template #right>
      <view v-if="hasAccessByCodes(['system:menu:create'])" class="yx-link px-24rpx" @click="handleForm">
        新增
      </view>
    </template>

    <!-- 搜索 -->
    <SearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

    <!-- 面包屑导航 -->
    <Breadcrumb ref="breadcrumbRef" v-model="currentParentId" />

    <!-- 列表 -->
    <yx-page-state v-if="loadState !== 'ready'" :state="loadState" @back="handleBack" @retry="handleRefresh" />
    <view v-else>
      <view v-if="currentList.length" class="yx-muted px-44rpx pt-32rpx text-26rpx">
        共 {{ currentList.length }} 项
      </view>
      <yx-section v-if="currentList.length">
        <yx-row v-for="(item, i) in currentList" :key="item.id" :title="item.name" :note="getTypeDesc(item)" :divider="i > 0" strong link @click="handleDetail(item.id)">
          <template #leading>
            <yx-icon-tile :name="getTypeIcon(item.type)" :size="80" />
          </template>
          <template #trailing>
            <view v-if="item.children?.length" class="yx-link" @click.stop="handleEnterChildren(item)">
              子菜单 ({{ item.children.length }})
            </view>
          </template>
        </yx-row>
      </yx-section>
      <!-- 空状态 -->
      <yx-list-empty v-if="!currentList.length" icon="apps" custom-back :filtered="hasFilter(queryParams)" @back="handleBack" @reset="searchBar?.reset()" />
    </view>
  </yx-list-page>
</template>
