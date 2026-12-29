<script setup lang="ts">
withDefaults(defineProps<{ label: string, tone?: 'success' | 'muted' | 'danger' | 'warning' }>(), { tone: 'muted' })
</script>

<template>
  <view class="status" :class="`status--${tone}`">
    <view class="status__dot" />
    {{ label }}
  </view>
</template>

<style scoped>
.status {
  display: inline-flex;
  gap: 10rpx;
  flex-shrink: 0;
  white-space: nowrap;
  align-items: center;
  color: var(--yx-text);
  padding: 0 18rpx;
  background: var(--yx-bg);
  line-height: 46rpx;
  border-radius: 24rpx;
  font-size: 24rpx;
}
.status__dot {
  background: currentColor;
  border-radius: 50%;
  width: 11rpx;
  height: 11rpx;
}
.status--success {
  background: var(--yx-success-bg);
  color: var(--yx-success);
}
.status--danger {
  background: var(--yx-danger-bg);
  color: var(--yx-danger);
}
.status--warning {
  background: var(--yx-warning-bg);
  color: var(--yx-warning);
}
</style>
