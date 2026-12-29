<script lang="ts" setup>
import { navigateBackPlus } from '@/utils'

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '仅支持 PC - 有序工作台',
  },
})

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}
</script>

<template>
  <yx-page title="仅支持 PC" custom-back @back="handleBack">
    <yx-state icon="desktop" title="该功能仅支持 PC" message="请在电脑端打开管理后台完成相关操作。" action="返回" @action="handleBack" />
  </yx-page>
</template>
