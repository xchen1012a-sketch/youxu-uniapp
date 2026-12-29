<!-- 代码生成导入表页 -->
<script lang="ts" setup>
import type { DatabaseTableRespVO } from '@/api/infra/codegen'

import { ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { createCodegenList, getDatabaseTableList } from '@/api/infra/codegen'
import { usePageRead } from '@/hooks/usePageRead'
import { delay, navigateBackPlus } from '@/utils'
import DataSourceConfigFormPicker from '@/pages-infra/data-source-config/components/data-source-config-form-picker.vue'

definePage({
  style: {
    navigationBarTitleText: '导入表 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const dataSourceConfigId = ref<number>() // 选中数据源
const searchName = ref('') // 表名搜索
const tables = ref<DatabaseTableRespVO[]>([]) // 可导入的表
const selected = ref<string[]>([]) // 已选表名
const { loadState, readPage } = usePageRead('ready')
const importing = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/codegen/index')
}

/** 切换选中 */
function toggle(name: string) {
  if (importing.value) return
  const index = selected.value.indexOf(name)
  if (index >= 0) {
    selected.value.splice(index, 1)
  } else {
    selected.value.push(name)
  }
}

/** 加载可导入的表 */
function getList() {
  if (dataSourceConfigId.value == null || importing.value) return
  selected.value = []
  return readPage(async () => {
    if (dataSourceConfigId.value == null) return false
    tables.value = await getDatabaseTableList({
      dataSourceConfigId: dataSourceConfigId.value,
      name: searchName.value.trim() || undefined,
    })
    return true
  })
}

/** 导入选中的表 */
async function handleImport() {
  if (importing.value || loadState.value !== 'ready' || !selected.value.length || dataSourceConfigId.value == null) {
    return
  }
  importing.value = true
  try {
    // 发起导入
    await createCodegenList({
      dataSourceConfigId: dataSourceConfigId.value,
      tableNames: [...selected.value],
    })
    selected.value = []
    toast.success('导入成功')
    // 通知列表刷新并返回
    uni.$emit('infra:codegen:reload')
    delay(handleBack)
  } finally {
    importing.value = false
  }
}
</script>

<template>
  <yx-list-page title="导入表" paging @back="handleBack">
    <!-- 数据源 + 表名搜索 -->
    <view class="yx-surface" :class="{ 'pointer-events-none': importing }">
      <DataSourceConfigFormPicker v-model="dataSourceConfigId" @change="getList" />
    </view>
    <view class="yx-surface flex items-center gap-16rpx px-24rpx pb-20rpx">
      <wd-input v-model="searchName" :disabled="importing" class="flex-1" placeholder="按表名称搜索" clearable />
      <wd-button size="small" type="primary" :disabled="importing" @click="getList">
        搜索
      </wd-button>
    </view>

    <!-- 可导入的表（多选；已导入的会被后端过滤） -->
    <scroll-view class="min-h-0 flex-1" scroll-y>
      <yx-page-state v-if="loadState !== 'ready'" :state="loadState" @retry="getList" @back="handleBack" />
      <yx-state v-else-if="dataSourceConfigId != null && !tables.length" title="暂无可导入的表" />
      <yx-section v-else-if="tables.length">
        <yx-row v-for="(t, index) in tables" :key="t.name" :title="t.name" :note="t.comment" :divider="index > 0" @click="toggle(t.name)">
          <template #trailing>
            <wd-icon v-if="selected.includes(t.name)" name="check" size="36rpx" color="var(--yx-accent)" />
          </template>
        </yx-row>
      </yx-section>
    </scroll-view>

    <!-- 底部导入 -->
    <yx-footer>
      <view class="yx-detail-footer-actions">
        <wd-button
          class="flex-1" type="primary"
          :disabled="!selected.length" :loading="importing"
          @click="handleImport"
        >
          导入{{ selected.length ? ` (${selected.length})` : '' }}
        </wd-button>
      </view>
    </yx-footer>
  </yx-list-page>
</template>
