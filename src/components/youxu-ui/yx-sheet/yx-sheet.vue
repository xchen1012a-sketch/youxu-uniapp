<script setup lang="ts">
import { useThemeStore } from '@/store/theme'
import { discardGuard } from '@/utils/discard'

const props = defineProps<{
  modelValue: boolean
  title: string
  action?: string
  secondary?: string
  zIndex?: number
  retain?: boolean
  loading?: boolean
  disabled?: boolean
  dirty?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [visible: boolean], 'confirm': [], 'secondary': [] }>()
const theme = useThemeStore()
const canLeave = discardGuard()
async function close() {
  if (!props.loading && await canLeave(props.dirty) && !props.loading) emit('update:modelValue', false)
}
</script>

<template>
  <wd-popup
    :model-value="modelValue" :z-index="zIndex ?? 12" :hide-when-close="!retain" root-portal position="bottom" safe-area-inset-bottom
    :close-on-click-modal="false" :custom-class="`wot-theme-${theme.theme}`"
    :custom-style="`border-radius: 40rpx 40rpx 0 0; background: var(--yx-surface);${theme.style}`"
    @click-modal="close" @update:model-value="!$event && close()"
  >
    <view class="sheet-head">
      <text class="yx-cut">{{ title }}</text>
      <view class="sheet-close" role="button" aria-label="关闭" :aria-disabled="loading" @click="close">
        <wd-icon name="close" size="34rpx" />
      </view>
    </view>
    <scroll-view v-if="modelValue || retain" class="sheet-body" scroll-y :show-scrollbar="false">
      <slot />
    </scroll-view>
    <view v-if="action" class="sheet-actions">
      <wd-button v-if="secondary" class="flex-1" block variant="plain" :disabled="loading" @click="!loading && emit('secondary')">
        {{ secondary }}
      </wd-button>
      <wd-button
        class="flex-1" type="primary" block :disabled="disabled || loading" :loading="loading"
        :custom-style="`border-radius: 26rpx;${disabled ? '' : `background:${theme.palette.accent}`}`"
        @click="!disabled && !loading && emit('confirm')"
      >
        {{ action }}
      </wd-button>
    </view>
  </wd-popup>
</template>

<style scoped>
.sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx 32rpx 18rpx;
  gap: 16rpx;
  color: var(--yx-ink);
  font-size: 36rpx;
  font-weight: 650;
}
.sheet-close {
  flex-shrink: 0;
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--yx-bg);
  color: var(--yx-text);
}
.sheet-body {
  max-height: min(61vh, calc(100vh - 310rpx - env(safe-area-inset-bottom)));
  color: var(--yx-ink);
  overflow-wrap: anywhere;
}
.sheet-actions {
  padding: 24rpx var(--yx-space) 32rpx;
  display: flex;
  gap: 24rpx;
}
</style>
