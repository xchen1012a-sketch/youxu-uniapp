<!-- 邮件管理页 -->
<script lang="ts" setup>
import { computed, ref } from 'vue'

import { useAccess } from '@/hooks/useAccess'
import { navigateBackPlus } from '@/utils'

import AccountList from './modules/account-list.vue'
import LogList from './modules/log-list.vue'
import TemplateList from './modules/template-list.vue'

definePage({
  style: {
    navigationBarTitleText: '邮件管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const tabTypes: string[] = ['account', 'template', 'log'] // 标签页顺序
const tabIndex = ref('0') // 当前标签页名称
const tabType = computed<string>(() => tabTypes[Number(tabIndex.value)])

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

/** 切换标签页 */
function handleTabChange({ name }: { name: string }) {
  tabIndex.value = name
}
</script>

<template>
  <yx-list-page title="邮件管理" paging @back="handleBack">
    <!-- 标签页 -->
    <view v-if="hasAccessByCodes(['system:mail-account:query', 'system:mail-template:query', 'system:mail-log:query'])" class="yx-surface">
      <wd-tabs v-model="tabIndex" shrink @change="handleTabChange">
        <wd-tab v-if="hasAccessByCodes(['system:mail-account:query'])" name="0" title="邮箱账号" />
        <wd-tab v-if="hasAccessByCodes(['system:mail-template:query'])" name="1" title="邮件模板" />
        <wd-tab v-if="hasAccessByCodes(['system:mail-log:query'])" name="2" title="邮件日志" />
      </wd-tabs>
    </view>
    <yx-page-state v-else state="forbidden" @back="handleBack" />
    <!-- 列表 -->
    <AccountList v-if="tabType === 'account' && hasAccessByCodes(['system:mail-account:query'])" class="min-h-0 flex-1" />
    <TemplateList v-if="tabType === 'template' && hasAccessByCodes(['system:mail-template:query'])" class="min-h-0 flex-1" />
    <LogList v-if="tabType === 'log' && hasAccessByCodes(['system:mail-log:query'])" class="min-h-0 flex-1" />
  </yx-list-page>
</template>
