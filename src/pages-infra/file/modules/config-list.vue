<script lang="ts" setup>
import type { FileConfigPageReqVO, FileConfigRespVO } from '@/api/infra/file-config'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { onMounted, onUnmounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { getFileConfigPage, testFileConfig, updateFileConfigMaster } from '@/api/infra/file-config'
import { useAccess } from '@/hooks/useAccess'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import SearchForm from './config-search-form.vue'

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<FileConfigPageReqVO>({})

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<FileConfigRespVO>(
  page => getFileConfigPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: FileConfigPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 新增文件配置 */
function handleForm() {
  uni.navigateTo({
    url: '/pages-infra/file/config/form/index',
  })
}

/** 查看文件配置详情 */
function handleDetail(id: number) {
  uni.navigateTo({
    url: `/pages-infra/file/config/detail/index?id=${id}`,
  })
}

/** 测试文件配置 */
async function handleTest(item: FileConfigRespVO) {
  let url: string
  try {
    toast.loading('测试上传中...')
    url = await testFileConfig(item.id!)
  } finally {
    toast.close()
  }
  if (!url) {
    return
  }

  try {
    await dialog.confirm({
      title: '测试上传成功',
      msg: '是否复制该文件链接？',
    })
  } catch {
    return
  }

  // 复制链接到剪贴板
  uni.setClipboardData({
    data: url,
    success: () => {
      uni.hideToast()
      toast.success('链接已复制，请在浏览器中打开')
    },
  })
}

/** 设为主配置 */
async function handleMaster(item: FileConfigRespVO) {
  try {
    await dialog.confirm({
      title: '提示',
      msg: `是否要将"${item.name}"设为主配置？`,
    })
  } catch {
    return
  }

  toast.loading('设置中...')
  try {
    await updateFileConfigMaster(item.id!)
  } finally {
    toast.close()
  }
  toast.success('设置成功')
  // 刷新列表
  handleRefresh()
}

/** 初始化 */
onMounted(() => {
  uni.$on('infra:file-config:reload', handleRefresh)
})

/** 卸载 */
onUnmounted(() => {
  uni.$off('infra:file-config:reload', handleRefresh)
})
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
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
          icon="folder" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.id" :divider="index > 0" icon="folder" color="#8356ed" :title="String(item.name || '—')" :note="[item.remark].filter(Boolean).join(' · ')" manage @detail="handleDetail(item.id)">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-32rpx font-semibold">
                  {{ item.name }}
                </view>
                <view class="flex items-center gap-8rpx">
                  <view v-if="item.master" class="rounded-4rpx bg-green-500 px-8rpx py-2rpx text-24rpx text-white">
                    主配置
                  </view>
                  <dict-tag :type="DICT_TYPE.INFRA_FILE_STORAGE" :value="item.storage" />
                </view>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">配置编号：</text>
                <text>{{ item.id }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">备注：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.remark }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">创建时间：</text>
                <text>{{ formatDateTime(item.createTime) }}</text>
              </view>
              <!-- 操作按钮 -->
              <view class="mt-16rpx flex justify-end gap-16rpx">
                <wd-button
                  v-if="hasAccessByCodes(['infra:file-config:update']) && !item.master"
                  size="small" type="info" @click.stop="handleMaster(item)"
                >
                  设为主配置
                </wd-button>
                <wd-button
                  v-if="hasAccessByCodes(['infra:file-config:query'])"
                  size="small" type="info" @click.stop="handleTest(item)"
                >
                  测试
                </wd-button>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>

    <!-- 新增按钮 -->
    <wd-fab
      v-if="hasAccessByCodes(['infra:file-config:create'])"
      position="right-bottom"
      type="primary"
      :expandable="false"
      @click="handleForm"
    />
  </view>
</template>
