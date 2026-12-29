<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{ ext?: string, src?: string }>()
const failed = ref(false)
watch(() => props.src, () => {
  failed.value = false
})
const preview = computed(() => props.src && !failed.value)
const label = computed(() => {
  const ext = props.ext?.toUpperCase()
  if (!ext || !/^[A-Z0-9]{1,5}$/.test(ext)) return 'FILE'
  return ['DOCX', 'XLSX', 'PPTX'].includes(ext) ? ext.slice(0, 3) : ext
})
const colors: Record<string, string> = { PDF: '#ed5363', XLS: '#009d8b', CSV: '#009d8b', PPT: '#ef8a15', DOC: '#3979ee' }
const color = computed(() => colors[label.value] || '#8063df')
</script>

<template>
  <view class="cover" :style="{ color, backgroundColor: preview ? 'var(--yx-tint)' : `${color}19` }">
    <image v-if="preview" class="h-full w-full" :src="src" mode="aspectFill" lazy-load @error="failed = true" />
    <view v-else class="paper">
      <view class="paper__lines" />
      <text class="paper__tag" :style="{ backgroundColor: color }">{{ label }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.cover {
  height: 206rpx;
  overflow: hidden;
  border-radius: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.paper {
  position: relative;
  width: 92rpx;
  height: 132rpx;
  background: #fff;
  border-radius: 9rpx;
  box-shadow: 3rpx 4rpx 0 rgba(28, 43, 64, 0.09);
  &::before {
    content: '';
    position: absolute;
    right: 0;
    border-style: solid;
    border-width: 0 30rpx 30rpx 0;
    border-color: transparent transparent currentColor;
    opacity: 0.55;
  }
  &__lines {
    margin: 43rpx 14rpx 0;
    height: 12rpx;
    border-block: 3rpx solid currentColor;
    opacity: 0.65;
  }
  &__tag {
    position: absolute;
    left: -15rpx;
    bottom: 18rpx;
    padding: 6rpx 12rpx;
    color: #fff;
    font-weight: 700;
    font-size: 22rpx;
    border-radius: 8rpx;
  }
}
</style>
