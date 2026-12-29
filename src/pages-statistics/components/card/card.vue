<script lang="ts" setup>
defineProps<{
  title?: string // 卡片标题，缺省则不渲染标题行
}>()
</script>

<template>
  <!-- 基础卡片壳：白底圆角阴影 + 内边距，可选标题行（右侧 extra 插槽） -->
  <view class="yx-surface rounded-12rpx p-24rpx shadow-sm">
    <view v-if="title || $slots.extra" class="mb-20rpx flex items-center justify-between">
      <text class="yx-ink text-30rpx font-semibold">{{ title }}</text>
      <slot name="extra" />
    </view>
    <slot />
  </view>
</template>
