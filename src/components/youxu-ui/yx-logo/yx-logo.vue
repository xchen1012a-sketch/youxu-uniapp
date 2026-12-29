<script setup lang="ts">
defineProps<{ size: number }>()
</script>

<template>
  <image src="/static/logo.png" mode="aspectFit" :style="{ width: `${size}rpx`, height: `${size}rpx` }" />
</template>
