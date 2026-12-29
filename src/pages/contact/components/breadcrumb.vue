<script lang="ts" setup>
import type { DeptSimpleRespVO } from '@/api/system/dept'
import { departmentPath } from '@/utils/mobile-view'

const props = defineProps<{ modelValue: number, departments: DeptSimpleRespVO[] }>()
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()
const breadcrumbList = computed(() => departmentPath(props.departments, props.modelValue))
</script>

<template>
  <view class="px-32rpx py-12rpx">
    <scroll-view scroll-x class="whitespace-nowrap">
      <view class="inline-flex items-center">
        <view
          class="flex items-center text-28rpx"
          :class="breadcrumbList.length > 0 ? 'yx-link' : 'yx-muted'"
          @click="emit('update:modelValue', 0)"
        >
          <text>全部</text>
        </view>
        <template v-for="(item, index) in breadcrumbList" :key="item.id">
          <wd-icon name="arrow-right" size="12px" color="var(--yx-muted)" custom-class="mx-8rpx" />
          <view
            class="flex items-center text-28rpx"
            :class="index < breadcrumbList.length - 1 ? 'yx-link' : 'yx-muted'"
            @click="emit('update:modelValue', item.id)"
          >
            <text>{{ item.name }}</text>
          </view>
        </template>
      </view>
    </scroll-view>
  </view>
</template>
