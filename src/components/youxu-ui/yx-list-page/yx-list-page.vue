<script setup lang="ts">
defineProps<{ title: string, paging?: boolean }>()
const emit = defineEmits<{ back: [] }>()
</script>

<template>
  <yx-page :title="title" :paging="paging" custom-back @back="emit('back')">
    <template #right>
      <slot name="right" />
    </template>
    <slot />
  </yx-page>
</template>
