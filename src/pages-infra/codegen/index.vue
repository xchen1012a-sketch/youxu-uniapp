<!-- 代码生成列表页 -->
<script lang="ts" setup>
import type { CodegenTablePageReqVO, CodegenTableRespVO } from '@/api/infra/codegen'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { getCodegenTablePage } from '@/api/infra/codegen'
import { useAccess } from '@/hooks/useAccess'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import SearchForm from './modules/search-form.vue'

definePage({
  style: {
    navigationBarTitleText: '代码生成 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<CodegenTablePageReqVO>({})

/** 返回上一页 */
function handleBack() {
  navigateBackPlus()
}

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<CodegenTableRespVO>(
  page => getCodegenTablePage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: CodegenTablePageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 查看代码生成详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-infra/codegen/detail/index?id=${id}`,
  })
}

/** 导入表 */
function handleImport() {
  uni.navigateTo({
    url: '/pages-infra/codegen/import/index',
  })
}

/** 初始化 */
onMounted(() => {
  uni.$on('infra:codegen:reload', handleRefresh)
})

/** 卸载 */
onUnload(() => {
  uni.$off('infra:codegen:reload', handleRefresh)
})
</script>

<template>
  <yx-list-page title="代码生成" paging @back="handleBack">
    <template #right>
      <view v-if="hasAccessByCodes(['infra:codegen:create'])" class="yx-link px-24rpx" @click="handleImport">
        导入
      </view>
    </template>

    <!-- 搜索 -->
    <SearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

    <!-- 列表 -->
    <z-paging
      ref="pagingRef"
      v-model="list"
      :fixed="false"
      class="min-h-0 flex-1"
      :default-page-size="10"
      :refresher-enabled="true"
      :inside-more="true"
      :loading-more-default-as-loading="true"
      @query="queryList"
    >
      <template #empty="{ isLoadFailed }">
        <yx-list-empty
          icon="code" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row
            v-for="(item, index) in list" :key="item.id" :divider="index > 0"
            icon="code" color="#3378f6" :title="item.tableName" :note="item.tableComment" manage @detail="handleDetail(item.id)"
          >
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink min-w-0 flex-1 truncate text-32rpx font-semibold">
                  {{ item.tableName }}
                </view>
                <dict-tag class="ml-16rpx shrink-0" :type="DICT_TYPE.INFRA_CODEGEN_TEMPLATE_TYPE" :value="item.templateType" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">表描述：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.tableComment }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">实体类：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.className }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">模块/业务：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.moduleName }} / {{ item.businessName }}</text>
              </view>
              <view class="yx-muted flex items-center justify-between text-28rpx">
                <view class="flex items-center">
                  <text class="yx-secondary mr-8rpx shrink-0">场景：</text>
                  <dict-tag :type="DICT_TYPE.INFRA_CODEGEN_SCENE" :value="item.scene" />
                </view>
                <text class="yx-secondary text-24rpx">{{ formatDateTime(item.createTime) }}</text>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>
  </yx-list-page>
</template>
