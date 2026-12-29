<!-- 代码生成预览页 -->
<script lang="ts" setup>
import type { CodegenPreviewRespVO } from '@/api/infra/codegen'

import { computed, onMounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { previewCodegen } from '@/api/infra/codegen'
import { navigateBackPlus } from '@/utils'
import { usePageRead } from '@/hooks/usePageRead'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '代码预览 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const { loadState, readPage } = usePageRead()
const files = ref<CodegenPreviewRespVO[]>([])
const activeIndex = ref(0) // 当前文件下标
const filePickerVisible = ref(false)

const current = computed(() => files.value[activeIndex.value]) // 当前文件
const currentFileName = computed(() => current.value ? baseName(current.value.filePath) : '')

/** 取文件路径末段作为文件名 */
function baseName(filePath: string) {
  const segments = filePath.split('/')
  return segments[segments.length - 1] || filePath
}

/** 选择文件 */
function selectFile(index: number) {
  activeIndex.value = index
  filePickerVisible.value = false
}

/** 复制当前文件代码 */
function handleCopy() {
  if (!current.value) {
    return
  }
  uni.setClipboardData({
    data: current.value.code,
    success: () => toast.success('已复制到剪贴板'),
  })
}

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/codegen/index')
}

/** 加载预览代码 */
function getPreview() {
  return readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    files.value = await previewCodegen(id)
    return true
  })
}

/** 初始化 */
onMounted(getPreview)
</script>

<template>
  <yx-list-page title="代码预览" paging @back="handleBack">
    <yx-page-state v-if="loadState !== 'ready'" :state="loadState" @retry="getPreview" @back="handleBack" />
    <yx-state v-else-if="!current" title="暂无预览代码" />
    <template v-else>
      <!-- 文件选择 + 复制 -->
      <view class="yx-surface flex items-center gap-16rpx px-24rpx py-16rpx">
        <view
          class="yx-background min-w-0 flex flex-1 items-center rounded-8rpx px-20rpx py-16rpx"
          @click="filePickerVisible = true"
        >
          <wd-icon name="file" size="32rpx" color="var(--yx-accent)" />
          <text class="yx-ink mx-12rpx min-w-0 flex-1 truncate text-28rpx">{{ currentFileName || '请选择文件' }}</text>
          <wd-icon name="arrow-down" size="28rpx" color="var(--yx-muted)" />
        </view>
        <wd-button size="small" variant="plain" :disabled="!current" @click="handleCopy">
          复制
        </wd-button>
      </view>

      <!-- 代码内容 -->
      <scroll-view
        class="min-h-0 flex-1"
        scroll-x scroll-y
      >
        <text class="code-text" :user-select="true" :selectable="true">{{ current.code }}</text>
      </scroll-view>
      <yx-sheet v-model="filePickerVisible" :title="`选择文件（${files.length}）`">
        <yx-row v-for="(file, index) in files" :key="file.filePath" :title="baseName(file.filePath)" :note="file.filePath" :divider="index > 0" @click="selectFile(index)">
          <template #trailing>
            <wd-icon v-if="index === activeIndex" name="check" size="32rpx" color="var(--yx-accent)" />
          </template>
        </yx-row>
      </yx-sheet>
    </template>
  </yx-list-page>
</template>

<style lang="scss" scoped>
.code-text {
  display: inline-block;
  padding: 24rpx;
  font-family: 'SF Mono', Menlo, Consolas, Monaco, monospace;
  font-size: 24rpx;
  line-height: 1.6;
  color: var(--yx-ink);
  white-space: pre;
}
</style>
