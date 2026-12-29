<!-- 数据源配置详情页 -->
<script lang="ts" setup>
import type { DataSourceConfigRespVO } from '@/api/infra/data-source-config'
import { usePageRead } from '@/hooks/usePageRead'

import { onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteDataSourceConfig, getDataSourceConfig } from '@/api/infra/data-source-config'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '数据源配置详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const detailData = ref<DataSourceConfigRespVO>()
const deleting = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/data-source-config/index')
}

/** 复制文本并提示 */
function handleCopyText(text?: string, title?: string) {
  if (!text) {
    return
  }
  uni.setClipboardData({
    data: text,
    success: () => {
      uni.hideToast()
      toast.success(`${title || '内容'}已复制`)
    },
  })
}

/** 加载数据源配置详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (id === undefined) return false
    detailData.value = await getDataSourceConfig(id)
    return !!detailData.value
  })
}

/** 编辑数据源配置 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-infra/data-source-config/form/index?id=${id}`,
  })
}

/** 删除数据源配置 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该数据源配置吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteDataSourceConfig(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('infra:data-source-config:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onShow(getDetail)
</script>

<template>
  <yx-detail-page
    title="数据源配置详情" :state="loadState" :busy="deleting" :primary="detailData && detailData.id !== 0 && hasAccessByCodes(['infra:data-source-config:update']) ? '编辑数据源配置' : ''"
    :can-delete="!!detailData && detailData.id !== 0 && hasAccessByCodes(['infra:data-source-config:delete'])"
    @retry="getDetail" @back="handleBack"
    @primary="handleEdit" @delete="handleDelete"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="主键编号" :value="detailData?.id" />
      <yx-info label="数据源名称" :value="detailData?.name" />
      <yx-info label="数据源连接" link @click="handleCopyText(detailData?.url, '数据源连接')">
        <view class="break-all text-right">
          {{ detailData?.url }}
        </view>
      </yx-info>
      <yx-info label="用户名" :value="detailData?.username" />
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>
  </yx-detail-page>
</template>
