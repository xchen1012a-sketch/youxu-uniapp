<script lang="ts" setup>
withDefaults(defineProps<{ columns?: number, gap?: number }>(), { columns: 4, gap: 0 })
</script>

<template>
  <view class="yx-grid" :style="{ gridTemplateColumns: `repeat(${columns},minmax(0,1fr))`, gap: `${gap}rpx` }">
    <slot />
  </view>
</template>

<style scoped>
.yx-grid {
  display: grid;
  align-items: stretch;
}
</style>
