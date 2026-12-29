<!-- 文件详情页 -->
<script lang="ts" setup>
import type { FileRespVO } from '@/api/infra/file'
import { usePageRead } from '@/hooks/usePageRead'

import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteFile, getFile } from '@/api/infra/file'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { formatDateTime } from '@/utils/date'
import { formatFileSize, openFile } from '@/utils/download'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '文件详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const detailData = ref<FileRespVO>()
const deleting = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/file/index')
}

/** 加载文件详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getFile(id)
    return !!detailData.value
  })
}

/** 复制链接 */
function handleCopyUrl() {
  if (!detailData.value?.url) {
    toast.show('文件 URL 为空')
    return
  }
  uni.setClipboardData({
    data: detailData.value.url,
    success: () => {
      uni.hideToast()
      toast.success('复制成功')
    },
  })
}

/** 删除文件 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该文件吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteFile(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('infra:file:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onMounted(getDetail)
</script>

<template>
  <yx-detail-page
    title="文件详情" :state="loadState" :busy="deleting" :can-delete="hasAccessByCodes(['infra:file:delete'])"
    primary="打开文件"
    :actions="[{ name: '复制链接', value: 'copy' }]" @retry="getDetail"
    @back="handleBack" @delete="handleDelete" @primary="openFile(detailData?.url)" @select="handleCopyUrl"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="文件编号" :value="detailData?.id" />
      <yx-info label="文件名" :value="detailData?.name" />
      <yx-info label="文件路径" :value="detailData?.path" />
      <yx-info label="文件 URL" :value="detailData?.url" />
      <yx-info label="文件大小" :value="formatFileSize(detailData?.size)" />
      <yx-info label="文件类型" :value="detailData?.type" />
      <yx-info label="上传时间" :value="formatDateTime(detailData?.createTime)" />

      <!-- 文件预览 -->
      <view v-if="detailData?.type && detailData.type.includes('image')" class="m-24rpx">
        <view class="yx-secondary mb-16rpx text-28rpx">
          文件预览
        </view>
        <wd-img
          :src="detailData.url"
          mode="aspectFit"
          width="100%"
          height="400rpx"
          enable-preview
        />
      </view>
    </yx-section>
  </yx-detail-page>
</template>
