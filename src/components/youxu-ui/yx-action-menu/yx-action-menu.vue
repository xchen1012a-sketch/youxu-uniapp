<script setup lang="ts">
interface Action { name: string, value: string, danger?: boolean }
const props = defineProps<{ actions: Action[], busy?: boolean }>()
const emit = defineEmits<{ select: [event: { item: Action }] }>()
const open = ref(false)

function choose(item: Action) {
  if (!open.value || props.busy) return
  open.value = false
  emit('select', { item })
}
</script>

<template>
  <view v-if="actions.length" class="more" role="button" aria-label="更多操作" :aria-disabled="busy" @click="!busy && (open = true)">
    <wd-loading v-if="busy" />
    <wd-icon v-else name="more" size="44rpx" />
  </view>
  <yx-sheet v-model="open" title="更多操作">
    <view class="pb-24rpx">
      <view v-for="item in actions" :key="item.value" role="button" class="item" :class="{ 'item--danger': item.danger || item.value === 'delete' }" @click="choose(item)">
        {{ item.name }}
      </view>
    </view>
  </yx-sheet>
</template>

<style scoped>
.more {
  display: flex;
  width: 88rpx;
  height: 84rpx;
  align-items: center;
  justify-content: center;
}
.item {
  margin: 0 var(--yx-space);
  padding: 30rpx 0;
  font-size: 30rpx;
  border-top: 1px solid var(--yx-line);
}
.item:active {
  background: var(--yx-bg);
}
.item--danger {
  color: var(--yx-danger);
}
</style>
