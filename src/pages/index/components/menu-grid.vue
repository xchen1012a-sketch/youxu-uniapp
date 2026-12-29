<script setup lang="ts">
import type { MenuItem } from '../index'
import { useMenuNavigate } from '../index'

withDefaults(defineProps<{ menus: MenuItem[], column?: number, featured?: boolean }>(), { column: 4 })
const emit = defineEmits<{ add: [] }>()
const { navigateToMenu } = useMenuNavigate()
</script>

<template>
  <view class="apps">
    <yx-grid :columns="column">
      <view v-for="menu in menus" :key="menu.key" class="apps__item" @click="navigateToMenu(menu)">
        <yx-icon-tile v-if="featured" :name="menu.icon" :color="menu.iconColor" :size="92" solid />
        <wd-icon v-else :name="menu.icon" size="52rpx" :color="menu.iconColor || 'var(--yx-accent)'" />
        <text class="yx-tile-label">{{ menu.name }}</text>
      </view>
      <view v-if="featured && menus.length < 4" class="apps__item" aria-label="添加常用应用" role="button" @click="emit('add')">
        <view class="add-app">
          <wd-icon name="plus" size="46rpx" color="var(--yx-muted)" />
        </view>
      </view>
    </yx-grid>
  </view>
</template>

<style scoped>
.add-app {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 92rpx;
  height: 92rpx;
  border-radius: 28rpx;
  background: var(--yx-bg);
}
.apps {
  padding: 10rpx 24rpx 16rpx;
}
.apps__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
  padding: 16rpx 0 30rpx;
}
.apps__item:active {
  opacity: 0.6;
}
</style>
