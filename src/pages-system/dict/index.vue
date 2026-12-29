<!-- 字典管理页 -->
<script lang="ts" setup>
import { computed, ref } from 'vue'

import { navigateBackPlus } from '@/utils'

import DataList from './modules/data-list.vue'
import TypeList from './modules/type-list.vue'

definePage({
  style: {
    navigationBarTitleText: '字典管理 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const tabTypes: string[] = ['type', 'data'] // 标签页顺序
const tabIndex = ref(0)
const tabType = computed<string>(() => tabTypes[tabIndex.value])
const selectedDictType = ref<string>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

/** 切换标签页 */
function handleTabChange({ index }: { index: number }) {
  tabIndex.value = index
}

/** 选择字典类型并切换到字典数据 */
function handleTypeSelect(dictType: string) {
  selectedDictType.value = dictType
  tabIndex.value = 1
}
</script>

<template>
  <yx-list-page title="字典管理" paging @back="handleBack">
    <!-- 标签页 -->
    <view class="yx-surface">
      <wd-tabs v-model="tabIndex" shrink @change="handleTabChange">
        <wd-tab title="字典类型" />
        <wd-tab title="字典数据" />
      </wd-tabs>
    </view>
    <!-- 列表 -->
    <TypeList v-if="tabType === 'type'" class="min-h-0 flex-1" @select="handleTypeSelect" />
    <DataList v-if="tabType === 'data'" :dict-type="selectedDictType" class="min-h-0 flex-1" />
  </yx-list-page>
</template>
