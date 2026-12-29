<script setup lang="ts">
defineProps<{ title: string, message?: string, icon?: string, action?: string, loading?: boolean, compact?: boolean }>()
const emit = defineEmits<{ action: [] }>()
</script>

<template>
  <view class="state" :class="{ compact }" aria-live="polite">
    <view class="state__icon">
      <wd-loading v-if="loading" />
      <wd-icon v-else :name="icon || 'folder'" size="64rpx" color="var(--yx-accent)" />
    </view>
    <view class="state__title">
      {{ title }}
    </view>
    <view v-if="message" class="state__message">
      {{ message }}
    </view>
    <view v-if="action" class="yx-link" role="button" @click="emit('action')">
      {{ action }}
    </view>
  </view>
</template>

<style scoped>
.state {
  padding: 13vh 32rpx;
  display: flex;
  align-items: center;
  flex-direction: column;
  text-align: center;
}
.state.compact {
  padding: 42rpx 32rpx;
}
.state__icon {
  background: var(--yx-tint);
  border-radius: 50%;
  width: 144rpx;
  height: 144rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.state__title {
  font-size: 34rpx;
  font-weight: 650;
  margin: 32rpx 0 12rpx;
}
.state__message {
  color: var(--yx-text);
  margin-bottom: 24rpx;
}
</style>
