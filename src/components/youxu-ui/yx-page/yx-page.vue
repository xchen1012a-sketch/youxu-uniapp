<script setup lang="ts">
import { getNavbarHeight, navigateBackPlus } from '@/utils'

const props = defineProps<{
  customBack?: boolean
  title?: string
  tab?: boolean
  hero?: boolean
  paging?: boolean
  backUrl?: string
}>()

const emit = defineEmits<{ back: [] }>()
function back() {
  if (props.customBack) emit('back')
  else navigateBackPlus(props.backUrl)
}

let safeHeight = 'var(--status-bar-height, 0px)'
let rightInset = '0px'
// #ifdef MP-WEIXIN
safeHeight = `${getNavbarHeight()}px`
rightInset = `${uni.getWindowInfo().windowWidth - uni.getMenuButtonBoundingClientRect().left + 4}px`
// #endif
</script>

<template>
  <view class="yx-shell" :class="{ 'yx-shell--tab': tab, 'yx-shell--hero': hero, 'yx-shell--paging': paging }">
    <view v-if="tab || hero" class="yx-shell__safe" :style="{ height: safeHeight }" />
    <view v-if="title && tab" class="yx-shell__bar">
      <text>{{ title }}</text>
      <slot name="right" />
    </view>
    <wd-navbar v-else-if="title" :title="title" left-arrow safe-area-inset-top placeholder fixed @click-left="back">
      <template #right>
        <view :style="{ marginRight: rightInset }">
          <slot name="right" />
        </view>
      </template>
    </wd-navbar>
    <slot />
  </view>
</template>

<style scoped lang="scss">
.yx-shell {
  min-height: 100vh;
  min-width: 0;
  overflow-wrap: anywhere;
  box-sizing: border-box;
  color: var(--yx-ink);
  background: var(--yx-bg);
  font-size: 28rpx;
  &--paging {
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  &--tab {
    min-height: calc(100vh - 56px - env(safe-area-inset-bottom));
    &.yx-shell--paging {
      height: calc(100vh - 56px - env(safe-area-inset-bottom));
    }
  }
  &--hero {
    background: linear-gradient(160deg, var(--yx-wash), transparent 510rpx), var(--yx-bg);
  }
  &__safe {
    flex-shrink: 0;
  }
  &__bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24rpx 38rpx;
    min-height: 66rpx;
    flex-shrink: 0;
    background: var(--yx-surface);
    > text {
      font-size: 46rpx;
      font-weight: 700;
    }
  }
  &--hero &__bar {
    background: transparent;
  }
}
</style>
