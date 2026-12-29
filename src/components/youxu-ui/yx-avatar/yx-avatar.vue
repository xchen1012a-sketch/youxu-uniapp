<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { resolveAvatar } from '@/utils/avatar'

const props = withDefaults(defineProps<{ name: string, src?: string, size?: number, preview?: boolean }>(), { size: 84 })
const source = computed(() => resolveAvatar(props.src))
const error = ref(false)
watch(() => props.src, () => {
  error.value = false
})
const initials = computed(() => Array.from((props.name || '').trim()).slice(-2).join('') || '·')
const color = computed(() => ['#3378f6', '#8356ed', '#b9650b', '#008778', '#d64c63'][(props.name?.charCodeAt(0) || 0) % 5])
const sizeCss = computed(() => `${props.size}rpx`)
</script>

<template>
  <view class="avatar" :style="{ width: sizeCss, height: sizeCss, color, backgroundColor: `${color}19`, fontSize: `${size * 0.32}rpx` }">
    <wd-img v-if="source && !error" :key="source" :src="source" :width="sizeCss" :height="sizeCss" round mode="aspectFill" :enable-preview="preview" @error="error = true" />
    <text v-else>{{ initials }}</text>
  </view>
</template>

<style scoped>
.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
  border-radius: 50%;
  font-weight: 600;
}
</style>
