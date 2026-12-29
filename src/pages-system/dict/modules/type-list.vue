<script lang="ts" setup>
import type { DictTypePageReqVO, DictTypeRespVO } from '@/api/system/dict/type'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { onMounted, onUnmounted, ref } from 'vue'

import { getDictTypePage } from '@/api/system/dict/type'
import { useAccess } from '@/hooks/useAccess'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import TypeSearchForm from './type-search-form.vue'

const emit = defineEmits<{
  select: [dictType: string]
}>()

const { hasAccessByCodes } = useAccess()
const searchBar = ref<InstanceType<typeof TypeSearchForm>>()
const queryParams = ref<DictTypePageReqVO>({})

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<DictTypeRespVO>(
  page => getDictTypePage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: DictTypePageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 新增字典类型 */
function handleForm() {
  uni.navigateTo({
    url: '/pages-system/dict/type/form/index',
  })
}

/** 查看字典类型详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-system/dict/type/detail/index?id=${id}`,
  })
}

/** 选择字典类型，查看字典数据 */
function handleSelectType(item: DictTypeRespVO) {
  emit('select', item.type)
}

/** 初始化 */
onMounted(() => {
  uni.$on('system:dict-type:reload', handleRefresh)
})

/** 卸载 */
onUnmounted(() => {
  uni.$off('system:dict-type:reload', handleRefresh)
})
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
    <!-- 搜索 -->
    <TypeSearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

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
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="book" color="#3378f6" :title="String(item.name || '—')" :note="[item.type].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.name }}
                </view>
                <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="item.status" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">字典类型：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.type }}</text>
              </view>
              <view v-if="item.remark" class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">备注：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.remark }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">创建时间：</text>
                <text>{{ formatDateTime(item.createTime) }}</text>
              </view>
              <!-- 查看数据按钮 -->
              <view class="flex justify-end -mt-8">
                <wd-button size="small" type="info" @click.stop="handleSelectType(item)">
                  字典数据
                </wd-button>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>

    <!-- 新增按钮 -->
    <wd-fab
      v-if="hasAccessByCodes(['system:dict:create'])"
      position="right-bottom"
      type="primary"
      :expandable="false"
      @click="handleForm"
    />
  </view>
</template>
