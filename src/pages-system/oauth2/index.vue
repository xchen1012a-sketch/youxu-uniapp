<!-- OAuth2.0 管理页 -->
<script lang="ts" setup>
import { computed, ref } from 'vue'

import { useAccess } from '@/hooks/useAccess'
import { navigateBackPlus } from '@/utils'

import ClientList from './modules/client-list.vue'
import TokenList from './modules/token-list.vue'

definePage({
  style: {
    navigationBarTitleText: 'OAuth2.0 管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const tabTypes: string[] = ['client', 'token']
const tabIndex = ref(hasAccessByCodes(['system:oauth2-client:query']) ? '0' : '1')
const tabType = computed<string>(() => tabTypes[Number(tabIndex.value)])

/** Tab 切换 */
function handleTabChange({ name }: { name: string }) {
  tabIndex.value = name
}

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}
</script>

<template>
  <yx-list-page title="OAuth2.0 管理" paging @back="handleBack">
    <!-- Tab 切换 -->
    <view v-if="hasAccessByCodes(['system:oauth2-client:query', 'system:oauth2-token:page'])" class="yx-surface">
      <wd-tabs v-model="tabIndex" shrink @change="handleTabChange">
        <wd-tab v-if="hasAccessByCodes(['system:oauth2-client:query'])" name="0" title="应用管理" />
        <wd-tab v-if="hasAccessByCodes(['system:oauth2-token:page'])" name="1" title="令牌管理" />
      </wd-tabs>
    </view>

    <yx-page-state v-else state="forbidden" @back="handleBack" />
    <!-- 列表内容 -->
    <ClientList v-if="tabType === 'client' && hasAccessByCodes(['system:oauth2-client:query'])" class="min-h-0 flex-1" />
    <TokenList v-if="tabType === 'token' && hasAccessByCodes(['system:oauth2-token:page'])" class="min-h-0 flex-1" />
  </yx-list-page>
</template>
