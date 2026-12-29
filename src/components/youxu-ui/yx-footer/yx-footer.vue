<template>
  <view class="footer">
    <view class="yx-detail-footer">
      <slot />
    </view>
  </view>
</template>

<style scoped>
.footer {
  height: calc(160rpx + env(safe-area-inset-bottom));
  flex-shrink: 0;
}
</style>
