<script lang="ts" setup>
import { mobileTitle } from '@/config/brand'

defineProps<{ login?: boolean }>()
const title = import.meta.env.VITE_APP_TITLE
</script>

<template>
  <view class="header" :class="{ 'header--login': login }">
    <yx-logo :size="138" />
    <view class="mt-32rpx text-48rpx font-bold">
      {{ login && title === '有序管理系统' ? mobileTitle : title }}
    </view>
    <view v-if="login" class="yx-muted mt-22rpx text-28rpx">
      登录账号，继续使用移动端
    </view>
  </view>
</template>

<style scoped>
.header {
  padding: calc(110rpx + var(--status-bar-height, 0px)) 0 60rpx;
  color: var(--yx-ink);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.header--login {
  padding-top: calc(clamp(100rpx, 15vh, 280rpx) + var(--status-bar-height, 0px));
}
</style>
