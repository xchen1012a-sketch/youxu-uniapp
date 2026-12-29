<script lang="ts" setup>
import type { TagType } from '@wot-ui/ui/components/wd-tag/types'
import type { DictDataPageReqVO, DictDataRespVO } from '@/api/system/dict/data'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { onMounted, onUnmounted, ref, watch } from 'vue'

import { getDictDataPage } from '@/api/system/dict/data'
import { useAccess } from '@/hooks/useAccess'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import DataSearchForm from './data-search-form.vue'

const props = defineProps<{
  dictType?: string
}>()

const COLOR_TYPE_MAP: Record<string, TagType> = {
  default: 'default',
  primary: 'primary',
  success: 'success',
  info: 'default', // wd-tag 无 info，映射为 default
  warning: 'warning',
  danger: 'danger',
} // 颜色类型 => wd-tag 的 type 映射，和 src/components/dict-tag/dict-tag.vue 是一致的

const { hasAccessByCodes } = useAccess()
const searchBar = ref<InstanceType<typeof DataSearchForm>>()
const queryParams = ref<DictDataPageReqVO>({})

/** 获取标签类型 */
function getTagType(colorType: string): TagType {
  return COLOR_TYPE_MAP[colorType] || 'default'
}

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<DictDataRespVO>(
  page => getDictDataPage({ ...queryParams.value, dictType: queryParams.value.dictType || props.dictType, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: DictDataPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 新增字典数据 */
function handleForm() {
  uni.navigateTo({
    url: `/pages-system/dict/data/form/index?dictType=${props.dictType}`,
  })
}

/** 查看字典数据详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/dict/data/detail/index?id=${id}`,
  })
}

watch(
  () => props.dictType,
  () => {
    if (props.dictType) {
      handleRefresh()
    }
  },
)

/** 初始化 */
onMounted(() => {
  uni.$on('system:dict-data:reload', handleRefresh)
})

/** 卸载 */
onUnmounted(() => {
  uni.$off('system:dict-data:reload', handleRefresh)
})
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
    <!-- 搜索 -->
    <DataSearchForm ref="searchBar" :dict-type="dictType" @search="handleQuery" @reset="handleReset" />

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
          icon="book" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="book" color="#3378f6" :title="String(item.label || '—')" :note="[item.value].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.label }}
                </view>
                <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="item.status" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">字典键值：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.value }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">字典排序：</text>
                <text>{{ item.sort }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">颜色类型：</text>
                <wd-tag v-if="item.colorType" :type="getTagType(item.colorType)">
                  {{ item.colorType }}
                </wd-tag>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">CSS Class：</text>
                <view v-if="item.cssClass" class="rounded-4rpx px-8rpx py-2rpx text-24rpx text-white" :style="{ backgroundColor: item.cssClass }">
                  {{ item.cssClass }}
                </view>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">创建时间：</text>
                <text>{{ formatDateTime(item.createTime) }}</text>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>

    <!-- 新增按钮 -->
    <wd-fab
      v-if="hasAccessByCodes(['system:dict:create']) && dictType"
      position="right-bottom"
      type="primary"
      :expandable="false"
      @click="handleForm"
    />
  </view>
</template>
