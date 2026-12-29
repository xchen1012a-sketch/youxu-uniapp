<!-- 站内信管理页 -->
<script lang="ts" setup>
import { computed, ref } from 'vue'

import { useAccess } from '@/hooks/useAccess'
import { navigateBackPlus } from '@/utils'

import MessageList from './modules/message-list.vue'
import TemplateList from './modules/template-list.vue'

definePage({
  style: {
    navigationBarTitleText: '站内信管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const tabTypes: string[] = ['template', 'message']
const tabIndex = ref('0')
const tabType = computed<string>(() => tabTypes[Number(tabIndex.value)])

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

/** Tab 切换 */
function handleTabChange({ name }: { name: string }) {
  tabIndex.value = name
}
</script>

<template>
  <yx-list-page title="站内信管理" paging @back="handleBack">
    <!-- Tab 切换 -->
    <view v-if="hasAccessByCodes(['system:notify-template:query', 'system:notify-message:query'])" class="yx-surface">
      <wd-tabs v-model="tabIndex" shrink @change="handleTabChange">
        <wd-tab v-if="hasAccessByCodes(['system:notify-template:query'])" name="0" title="站内信模板" />
        <wd-tab v-if="hasAccessByCodes(['system:notify-message:query'])" name="1" title="站内信消息" />
      </wd-tabs>
    </view>
    <yx-page-state v-else state="forbidden" @back="handleBack" />
    <!-- 列表内容 -->
    <TemplateList v-if="tabType === 'template' && hasAccessByCodes(['system:notify-template:query'])" class="min-h-0 flex-1" />
    <MessageList v-if="tabType === 'message' && hasAccessByCodes(['system:notify-message:query'])" class="min-h-0 flex-1" />
  </yx-list-page>
</template>
