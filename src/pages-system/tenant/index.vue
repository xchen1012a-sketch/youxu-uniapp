<!-- 租户管理页 -->
<script lang="ts" setup>
import { computed, ref } from 'vue'

import { useAccess } from '@/hooks/useAccess'
import { navigateBackPlus } from '@/utils'

import PackageList from './modules/package-list.vue'
import TenantList from './modules/tenant-list.vue'

definePage({
  style: {
    navigationBarTitleText: '租户管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const tabTypes: string[] = ['tenant', 'package'] // tab 对应的列表类型
const tabIndex = ref(0)
const tabType = computed<string>(() => tabTypes[tabIndex.value]) // 当前列表类型

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

/** 切换 tab */
function handleTabChange({ index }: { index: number }) {
  tabIndex.value = index
}
</script>

<template>
  <yx-list-page title="租户管理" paging @back="handleBack">
    <!-- tab 切换 -->
    <view class="yx-surface">
      <wd-tabs v-model="tabIndex" shrink @change="handleTabChange">
        <wd-tab title="租户列表" />
        <wd-tab v-if="hasAccessByCodes(['system:tenant-package:query'])" title="租户套餐" />
      </wd-tabs>
    </view>

    <!-- 列表 -->
    <TenantList v-if="tabType === 'tenant'" class="min-h-0 flex-1" />
    <PackageList v-if="tabType === 'package' && hasAccessByCodes(['system:tenant-package:query'])" class="min-h-0 flex-1" />
  </yx-list-page>
</template>
