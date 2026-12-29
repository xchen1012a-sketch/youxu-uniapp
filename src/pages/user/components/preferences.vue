<script setup lang="ts">
import { palettes, useThemeStore } from '@/store/theme'
import { menuLayout, setMenuLayout } from '../../index/index'

const theme = useThemeStore()
const visible = ref(false)
const layouts = ['grid', 'list'] as const
function open() {
  visible.value = true
}
function preview() {
  visible.value = false
  uni.switchTab({ url: '/pages/index/index' })
}
defineExpose({ open })
</script>

<template>
  <yx-sheet v-model="visible" title="外观与布局" action="查看工作台" @confirm="preview">
    <view class="yx-muted px-32rpx py-14rpx text-26rpx">
      主题色
    </view>
    <yx-row v-for="(p, i) in palettes" :key="p.name" :title="p.name" :divider="i > 0" @click="theme.tone = i">
      <template #leading>
        <view class="h-32rpx w-32rpx rounded-full" :style="{ backgroundColor: p.accent }" />
      </template>
      <template #trailing>
        <wd-icon v-if="theme.tone === i" name="check" color="var(--yx-accent)" size="40rpx" />
      </template>
    </yx-row>
    <view class="yx-muted px-32rpx py-14rpx text-26rpx">
      工作台 · 全部应用
    </view>
    <yx-row v-for="(mode, i) in layouts" :key="mode" :title="i ? '列表' : '宫格'" :divider="i > 0" @click="setMenuLayout(mode)">
      <template #trailing>
        <wd-icon v-if="menuLayout === mode" name="check" color="var(--yx-accent)" size="40rpx" />
      </template>
    </yx-row>
  </yx-sheet>
</template>
