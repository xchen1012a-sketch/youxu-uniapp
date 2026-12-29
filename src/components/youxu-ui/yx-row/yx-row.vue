<script setup lang="ts">
defineProps<{ title: string, note?: string, value?: string | number, link?: boolean, divider?: boolean, strong?: boolean, time?: string, tall?: boolean, disabled?: boolean, wrapValue?: boolean }>()
</script>

<template>
  <view class="yx-row" :aria-disabled="disabled" :class="{ 'yx-row--disabled': disabled, 'yx-row--wrap': wrapValue, 'yx-row--link': link, 'yx-row--tall': tall }">
    <slot name="leading" />
    <view class="yx-row__body" :class="{ 'yx-row__body--line': divider, 'yx-row__body--note': !!note }">
      <view class="yx-row__content">
        <view class="flex items-center gap-12rpx">
          <view class="yx-row__title min-w-0 flex-1" :class="{ 'yx-row__title--bold': strong }">
            {{ title }}
          </view>
          <text v-if="time" class="text-23rpx text-[var(--yx-muted)]">{{ time }}</text>
        </view>
        <view v-if="note" class="yx-row__note">
          {{ note }}
        </view>
        <slot />
      </view>
      <text v-if="value !== undefined" class="yx-row__value">{{ value }}</text>
      <slot name="trailing" />
      <wd-icon v-if="link" name="arrow-right" size="30rpx" color="var(--yx-muted)" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.yx-row {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 0 30rpx;
  &--disabled {
    pointer-events: none;
    color: var(--yx-muted);
  }
  &--link:active {
    background: var(--yx-bg);
  }
  &__body {
    min-height: 118rpx;
    padding: 21rpx 0;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 14rpx;
    flex: 1;
    min-width: 0;
    &--line {
      border-top: 1px solid var(--yx-line);
    }
  }
  &__body--note {
    min-height: 146rpx;
  }
  &--tall &__body {
    min-height: 182rpx;
  }
  &__content {
    min-width: 0;
    flex: 1;
  }
  &__title,
  &__note,
  &__value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  &__title {
    color: var(--yx-ink);
    font-size: 30rpx;
    line-height: 44rpx;
    font-weight: 500;
  }
  &__title--bold {
    font-weight: 650;
  }
  &__note,
  &__value {
    color: var(--yx-text);
    font-size: 25rpx;
    line-height: 38rpx;
  }
  &__note {
    margin-top: 6rpx;
  }
  &__value {
    max-width: 48%;
  }
  &--wrap &__value {
    max-width: 60%;
    white-space: normal;
    text-align: right;
    word-break: break-all;
  }
}
</style>
