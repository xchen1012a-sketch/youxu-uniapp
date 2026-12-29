<script lang="ts" setup>
import Header from './header.vue'

defineProps<{ login?: boolean, centered?: boolean }>()
</script>

<template>
  <view class="auth-container">
    <Header :login="login" />
    <view class="form-container" :class="{ 'form-container--centered': centered }">
      <slot />
    </view>
  </view>
</template>

<style lang="scss" scoped>
// 页面容器
.auth-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: linear-gradient(160deg, var(--yx-wash), transparent 70%), var(--yx-bg);
  box-sizing: border-box;
}

// 表单容器
.form-container {
  margin: var(--yx-space);
  border-radius: var(--yx-radius);
  background: var(--yx-surface);
  padding: 40rpx;
}

.form-container--centered {
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>
