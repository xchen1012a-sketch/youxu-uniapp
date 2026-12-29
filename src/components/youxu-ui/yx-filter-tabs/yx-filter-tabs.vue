<script setup lang="ts">
defineProps<{ labels: string[], active: number, compact?: boolean }>()
const emit = defineEmits<{ select: [index: number] }>()
</script>

<template>
  <view class="tabs" role="tablist" :class="{ 'tabs--compact': compact }">
    <view v-for="(label, i) in labels" :key="i" class="tabs__item" role="tab" :aria-selected="i === active" :class="{ 'tabs__item--on': i === active }" @click="emit('select', i)">
      {{ label }}
    </view>
    <slot />
  </view>
</template>

<style scoped lang="scss">
.tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  background: var(--yx-surface);
  border-bottom: 1px solid var(--yx-line);
  &__item {
    flex: 1;
    position: relative;
    text-align: center;
    color: var(--yx-text);
    font-size: 28rpx;
    line-height: 86rpx;
    white-space: nowrap;
    min-width: 0;
    text-overflow: ellipsis;
    overflow: hidden;
    &--on {
      color: var(--yx-accent);
      font-weight: 650;
      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 52rpx;
        height: 6rpx;
        border-radius: 4rpx;
        background: currentColor;
      }
    }
  }
  &--compact &__item {
    flex: none;
    margin-right: 46rpx;
  }
}
</style>
