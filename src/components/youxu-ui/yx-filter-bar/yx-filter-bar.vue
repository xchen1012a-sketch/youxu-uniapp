<script setup lang="ts">
defineProps<{ modelValue: boolean, placeholder: string, title: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean], 'search': [], 'reset': [] }>()
</script>

<template>
  <view class="yx-tools">
    <yx-search trigger :placeholder="placeholder" @open="emit('update:modelValue', true)" />
  </view>
  <yx-sheet
    retain :model-value="modelValue" :title="title" action="搜索" secondary="重置"
    @update:model-value="emit('update:modelValue', $event)" @confirm="emit('search')" @secondary="emit('reset')"
  >
    <view class="yx-search-form-container">
      <slot />
    </view>
  </yx-sheet>
</template>
