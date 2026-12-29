<script lang="ts" setup>
import type { FilePageReqVO, FileRespVO } from '@/api/infra/file'
import { hasFilter } from '@/utils/view-state'

import { onMounted, onUnmounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteFile, getFilePage, uploadFile } from '@/api/infra/file'
import { useAccess } from '@/hooks/useAccess'
import { usePagedList } from '@/hooks/usePagedList'
import { useTeamName } from '@/hooks/useTeamName'
import { formatFileSize, getFileExtFromUrl, isImageFile, openFile } from '@/utils/download'

import SearchForm from './file-search-form.vue'

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const team = useTeamName()
const cards = ref(true)
const selected = ref<FileRespVO>()
function showFile(file: FileRespVO) {
  selected.value = file
}
function closeFile() {
  selected.value = undefined
}
const searchBar = ref<InstanceType<typeof SearchForm>>()
const queryParams = ref<FilePageReqVO>({})
const { list, total, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<FileRespVO>(page => getFilePage({ ...queryParams.value, ...page }))

/** 搜索列表 */
function handleQuery(data?: FilePageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 上传文件 */
function handleUpload() {
  uni.chooseImage({
    count: 1,
    success: async (res) => {
      const filePath = res.tempFilePaths[0]
      try {
        toast.loading('上传中...')
        await uploadFile(filePath)
        toast.success('上传成功')
        // 刷新列表
        handleRefresh()
      } catch {
        toast.show('上传失败')
      }
    },
  })
}

/** 复制链接 */
function handleCopyUrl(item: FileRespVO) {
  if (!item.url) {
    toast.show('文件 URL 为空')
    return
  }
  uni.setClipboardData({
    data: item.url,
    success: () => {
      toast.success('复制成功')
    },
  })
}

/** 查看文件详情 */
function handleDetail(id: number) {
  closeFile()
  uni.navigateTo({
    url: `/pages-infra/file/detail/index?id=${id}`,
  })
}

/** 删除文件 */
async function handleDelete(item: FileRespVO) {
  try {
    await dialog.confirm({
      title: '提示',
      msg: `确定要删除文件"${item.name || item.path}"吗？`,
    })
  } catch {
    return
  }
  // 执行删除
  toast.loading('删除中...')
  try {
    await deleteFile(item.id!)
  } finally {
    toast.close()
  }
  closeFile()
  toast.success('删除成功')
  // 刷新列表
  handleRefresh()
}

/** 初始化 */
onMounted(() => {
  uni.$on('infra:file:reload', handleRefresh)
})

/** 卸载 */
onUnmounted(() => {
  uni.$off('infra:file:reload', handleRefresh)
})
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
    <!-- 搜索 -->
    <SearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

    <view class="flex items-center justify-between px-32rpx py-12rpx">
      <text class="yx-muted text-26rpx">{{ total == null ? '文件' : `共 ${total} 项` }}</text>
      <view class="yx-link" @click="cards = !cards">
        <wd-icon :name="cards ? 'unordered-list' : 'apps'" size="34rpx" />{{ cards ? '列表' : '卡片' }}
      </view>
    </view>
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
      <view v-if="cards" class="file-grid">
        <yx-grid :columns="2" :gap="24">
          <view v-for="item in list" :key="item.id" class="file" @click="showFile(item)">
            <yx-file-cover
              :ext="getFileExtFromUrl(item.name || item.path)"
              :src="item.type?.startsWith('image/') || isImageFile(item.name || item.path) ? item.url : undefined"
            />
            <view class="yx-cut px-10rpx pt-24rpx text-28rpx font-semibold">
              {{ item.name || item.path }}
            </view>
            <view class="yx-muted px-10rpx pb-20rpx pt-12rpx text-24rpx">
              {{ formatFileSize(item.size) }}
            </view>
          </view>
        </yx-grid>
      </view>
      <yx-section v-else-if="list.length">
        <yx-row v-for="(item, i) in list" :key="item.id" :title="item.name || item.path" :note="[getFileExtFromUrl(item.name || item.path).toUpperCase(), formatFileSize(item.size)].filter(Boolean).join(' · ')" :divider="i > 0" link strong @click="showFile(item)">
          <template #leading>
            <yx-icon-tile name="folder" color="#8356ed" :size="80" />
          </template>
        </yx-row>
      </yx-section>
    </z-paging>
    <yx-sheet :model-value="!!selected" title="文件信息" action="返回文件列表" @update:model-value="closeFile" @confirm="closeFile">
      <template v-if="selected">
        <view class="mx-auto w-312rpx" @click="openFile(selected.url)">
          <yx-file-cover
            :ext="getFileExtFromUrl(selected.name || selected.path)"
            :src="selected.type?.startsWith('image/') || isImageFile(selected.name || selected.path) ? selected.url : undefined"
          />
        </view>
        <yx-info label="文件名称" :value="selected.name || selected.path" />
        <yx-info label="类型" :value="getFileExtFromUrl(selected.name || selected.path).toUpperCase() || selected.type" />
        <yx-info label="大小" :value="formatFileSize(selected.size)" />
        <yx-info v-if="team" label="所属团队" :value="team" />
        <view class="flex justify-around pt-18rpx">
          <view class="yx-link" @click="openFile(selected.url)">
            打开
          </view>
          <view class="yx-link" @click="handleCopyUrl(selected)">
            复制链接
          </view>
          <view class="yx-link" @click="handleDetail(selected.id)">
            详情
          </view>
          <view v-if="hasAccessByCodes(['infra:file:delete'])" class="yx-link" @click="handleDelete(selected)">
            删除
          </view>
        </view>
      </template>
    </yx-sheet>

    <!-- 上传按钮 -->
    <wd-fab
      position="right-bottom"
      type="primary"
      :expandable="false"
      @click="handleUpload"
    />
  </view>
</template>

<style scoped>
.file-grid {
  padding: 8rpx 32rpx 160rpx;
}
.file {
  min-width: 0;
  border-radius: var(--yx-radius);
  padding: 16rpx;
  color: var(--yx-ink);
  background: var(--yx-surface);
}
</style>
