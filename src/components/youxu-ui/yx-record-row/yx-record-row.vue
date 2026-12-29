<script setup lang="ts">
defineProps<{ title: string, note?: string, icon: string, color: string, divider?: boolean, manage?: boolean }>()
const emit = defineEmits<{ detail: [] }>()
const visible = ref(false)
function more() {
  visible.value = false
  emit('detail')
}
</script>

<template>
  <yx-row :title="title" :note="note" :divider="divider" link strong @click="visible = true">
    <template #leading>
      <yx-icon-tile :name="icon" :color="color" :size="80" />
    </template>
  </yx-row>
  <yx-sheet v-if="visible" v-model="visible" title="记录详情" action="返回列表" @confirm="visible = false">
    <view class="flex items-center gap-24rpx px-32rpx py-22rpx">
      <yx-icon-tile :name="icon" :color="color" :size="86" />
      <text class="min-w-0 flex-1 break-all text-32rpx font-bold">{{ title }}</text>
      <view v-if="manage" class="yx-link" @click="more">
        查看详情<wd-icon name="arrow-right" />
      </view>
    </view>
    <view class="px-12rpx">
      <slot />
    </view>
  </yx-sheet>
</template>
