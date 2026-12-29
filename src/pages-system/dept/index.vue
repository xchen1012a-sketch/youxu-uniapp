<!-- 部门树表页 -->
<script lang="ts" setup>
import type { DeptListReqVO, DeptRespVO } from '@/api/system/dept'
import type { UserSimpleRespVO } from '@/api/system/user'
import { usePageRead } from '@/hooks/usePageRead'
import { hasFilter } from '@/utils/view-state'

import { onUnload } from '@dcloudio/uni-app'
import { computed, onMounted, ref } from 'vue'

import { getDeptList } from '@/api/system/dept'
import { getSimpleUserList } from '@/api/system/user'
import { useAccess } from '@/hooks/useAccess'
import { navigateBackPlus } from '@/utils'
import { departmentMembers } from '@/utils/mobile-view'
import MemberSheet from '@/pages/contact/components/member-sheet.vue'
import { findChildren, handleTree } from '@/utils/tree'

import Breadcrumb from './modules/breadcrumb.vue'
import SearchForm from './modules/search-form.vue'

definePage({
  style: {
    navigationBarTitleText: '部门管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const { loadState, readPage } = usePageRead()
const searchBar = ref<InstanceType<typeof SearchForm>>()
const directory = ref<InstanceType<typeof MemberSheet>>()
const departments = ref<DeptRespVO[]>([])
const members = computed(() => {
  const names = new Map(departments.value.map(d => [d.id, d.name]))
  return userList.value.map(item => ({ ...item, deptName: item.deptName || names.get(item.deptId || 0) }))
})
const list = ref<DeptRespVO[]>([])
const queryParams = ref<DeptListReqVO>({})
const userList = ref<UserSimpleRespVO[]>([]) // 负责人名称映射
const currentParentId = ref(0)
const currentList = computed(() => {
  if (currentParentId.value === 0) {
    return list.value
  }
  return findChildren(list.value, currentParentId.value)
})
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
    const [data, users] = await Promise.all([getDeptList(queryParams.value), getSimpleUserList()])
    userList.value = users
    departments.value = data
    list.value = handleTree(data)
    return true
  })
}

/** 搜索列表 */
function handleQuery(data?: DeptListReqVO) {
  queryParams.value = { ...data }
  breadcrumbRef.value?.reset()
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 新增部门 */
function handleForm() {
  const parentId = currentParentId.value
  uni.navigateTo({
    url: parentId === 0 ? '/pages-system/dept/form/index' : `/pages-system/dept/form/index?parentId=${parentId}`,
  })
}

/** 查看部门详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/dept/detail/index?id=${id}`,
  })
}

/** 进入子部门层级 */
function handleEnterChildren(item: DeptRespVO) {
  breadcrumbRef.value?.enter({ id: item.id, name: item.name })
}

/** 获取负责人名称 */
function getLeaderName(leaderUserId?: number) {
  return userList.value.find(user => user.id === leaderUserId)?.nickname
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:dept:reload', handleRefresh)
  await handleRefresh()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:dept:reload', handleRefresh)
})
</script>

<template>
  <yx-list-page title="部门管理" @back="handleBack">
    <template #right>
      <view v-if="hasAccessByCodes(['system:dept:create'])" class="yx-link px-24rpx" @click="handleForm">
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
      <view v-if="currentList.length" class="yx-muted flex items-center justify-between px-44rpx pt-22rpx text-26rpx">
        <text>共 {{ currentList.length }} 项</text>
        <view class="yx-link" @click="directory?.open(currentParentId)">
          查看部门成员
        </view>
      </view>
      <yx-section v-if="currentList.length">
        <yx-row
          v-for="(item, i) in currentList" :key="item.id" :title="item.name"
          :note="[getLeaderName(item.leaderUserId), `${departmentMembers(userList, departments, item.id, '').length} 人`].filter(Boolean).join(' · ')"
          :divider="i > 0" strong link @click="directory?.open(item.id)"
        >
          <template #leading>
            <yx-icon-tile name="organization" :size="80" color="#119b88" />
          </template>
          <template #trailing>
            <view v-if="item.children?.length" class="yx-link" @click.stop="handleEnterChildren(item)">
              子部门
            </view>
          </template>
        </yx-row>
      </yx-section>
      <MemberSheet ref="directory" :people="members" :departments="departments">
        <template #tools="{ deptId }">
          <view v-if="deptId" class="yx-link px-32rpx" @click="handleDetail(deptId)">
            部门详情
          </view>
        </template>
      </MemberSheet>
      <!-- 空状态 -->
      <yx-list-empty v-if="!currentList.length" icon="organization" custom-back :filtered="hasFilter(queryParams)" @back="handleBack" @reset="searchBar?.reset()" />
    </view>
  </yx-list-page>
</template>
