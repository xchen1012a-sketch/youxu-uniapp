<script setup lang="ts">
defineProps<{ modelValue?: string, placeholder: string, trigger?: boolean, focus?: boolean, filled?: boolean, disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: string], 'open': [], 'confirm': [value: string] }>()
</script>

<template>
  <view class="search" :aria-label="placeholder" :aria-disabled="disabled" :class="{ 'search--filled': filled }" @click="trigger && !disabled && emit('open')">
    <wd-icon name="search-line" color="var(--yx-muted)" size="38rpx" />
    <text v-if="trigger" class="search__label">{{ placeholder }}</text>
    <input
      v-else class="search__field" :disabled="disabled" :aria-label="placeholder" :value="modelValue" :focus="focus" :placeholder="placeholder" confirm-type="search"
      @input="emit('update:modelValue', $event.detail.value)" @confirm="emit('confirm', $event.detail.value)"
    >
    <view v-if="!trigger && !disabled && modelValue" class="search__clear" role="button" aria-label="清空搜索" @click.stop="emit('update:modelValue', '')">
      <wd-icon name="close-circle-fill" color="var(--yx-muted)" size="34rpx" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.search {
  display: flex;
  gap: 16rpx;
  align-items: center;
  height: 82rpx;
  padding: 0 26rpx;
  border-radius: 25rpx;
  background: var(--yx-bg);
  font-size: 28rpx;
  &--filled {
    background: var(--yx-surface);
  }
  &__field,
  &__label {
    min-width: 0;
    flex: 1;
  }
  &__field {
    color: var(--yx-ink);
    height: 100%;
    font-size: inherit;
  }
  &__label {
    color: var(--yx-muted);
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  &__clear {
    padding: 20rpx 14rpx 20rpx 26rpx;
    margin-right: -14rpx;
  }
}
</style>
