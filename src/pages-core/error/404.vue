<script lang="ts" setup>
import { navigateBackPlus } from '@/utils'

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '页面不存在 - 有序工作台',
  },
})

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}
</script>

<template>
  <yx-page title="页面不存在" custom-back @back="handleBack">
    <yx-state icon="exclamation-circle" title="404" message="抱歉，您访问的页面不存在" action="返回" @action="handleBack" />
  </yx-page>
</template>
