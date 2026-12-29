<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ name: string, color?: string, size?: number, solid?: boolean, dot?: boolean }>(), { size: 66, color: '#3378f6' })
const background = computed(() => props.solid
  ? `linear-gradient(145deg, ${props.color}aa, ${props.color} 80%)`
  : `${props.color}18`)
</script>

<template>
  <view class="tile" :style="{ background, width: `${size}rpx`, height: `${size}rpx` }">
    <wd-icon :name="name" :size="`${size * 0.56}rpx`" :color="solid ? '#fff' : color" />
    <view v-if="dot" class="tile__dot" />
  </view>
</template>

<style scoped>
.tile {
  position: relative;
  border-radius: 30%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.tile__dot {
  position: absolute;
  top: -4rpx;
  right: -4rpx;
  width: 17rpx;
  height: 17rpx;
  border: 4rpx solid var(--yx-surface);
  background: #fa5967;
  border-radius: 50%;
}
</style>
