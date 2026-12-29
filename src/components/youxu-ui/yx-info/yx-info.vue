<script setup lang="ts">
defineProps<{ label: string, value?: unknown, link?: boolean }>()
</script>

<template>
  <view class="info">
    <text class="info__label">{{ label }}</text>
    <view class="info__value">
      <slot>{{ value === '' || value == null ? '—' : value }}</slot>
    </view>
    <wd-icon v-if="link" name="arrow-right" size="28rpx" color="var(--yx-muted)" />
  </view>
</template>

<style scoped>
.info {
  display: flex;
  align-items: center;
  gap: 32rpx;
  margin: 0 32rpx;
  border-bottom: 1px solid var(--yx-line);
  padding: 26rpx 0;
  font-size: 28rpx;
  line-height: 44rpx;
}
.info__label {
  color: var(--yx-text);
  flex-shrink: 0;
  max-width: 42%;
  overflow-wrap: anywhere;
}
.info__value {
  min-width: 0;
  flex: 1;
  text-align: right;
  word-break: break-all;
  white-space: pre-wrap;
  color: var(--yx-ink);
}
</style>
