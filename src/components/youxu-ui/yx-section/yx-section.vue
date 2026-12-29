<script setup lang="ts">
defineProps<{ title?: string, inside?: boolean, flush?: boolean }>()
</script>

<template>
  <view class="yx-section" :class="{ 'yx-section--flush': flush }">
    <view v-if="title && !inside" class="yx-section__heading">
      <text>{{ title }}</text>
      <slot name="action" />
    </view>
    <view class="yx-section__card">
      <view v-if="title && inside" class="yx-section__heading yx-section__heading--in">
        <text>{{ title }}</text>
        <slot name="action" />
      </view>
      <slot />
    </view>
  </view>
</template>

<style lang="scss" scoped>
.yx-section {
  margin: var(--yx-space);
  &--flush {
    margin: 0;
  }
  &__card {
    border-radius: var(--yx-radius);
    background: var(--yx-surface);
    overflow: hidden;
  }
  &__heading {
    padding: 8rpx 12rpx 22rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: var(--yx-text);
    > text:first-child {
      font-size: 32rpx;
      font-weight: 650;
      color: var(--yx-ink);
    }
    &--in {
      padding: 30rpx 34rpx 12rpx;
    }
  }
}
</style>
