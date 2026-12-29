<!-- 通知公告详情页 -->
<script lang="ts" setup>
import type { NoticeRespVO } from '@/api/system/notice'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteNotice, getNotice } from '@/api/system/notice'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '通知公告详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const dialog = useDialog()
const toast = useToast()
const detailData = ref<NoticeRespVO & { remark?: string }>()
const deleting = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/notice/index')
}

/** 加载通知公告详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getNotice(id)
    return !!detailData.value
  })
}

/** 编辑通知公告 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-system/notice/form/index?id=${id}`,
  })
}

/** 删除通知公告 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该通知公告吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteNotice(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:notice:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:notice:reload', getDetail)
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:notice:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="通知公告详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['system:notice:update']) ? '编辑通知公告' : ''"
    :can-delete="hasAccessByCodes(['system:notice:delete'])"
    @retry="getDetail" @back="handleBack"
    @primary="handleEdit" @delete="handleDelete"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="公告编号" :value="detailData?.id" />
      <yx-info label="公告标题" :value="detailData?.title" />
      <yx-info label="公告内容">
        <yx-rich-text :content="detailData?.content" />
      </yx-info>
      <yx-info label="公告类型">
        <dict-tag :type="DICT_TYPE.SYSTEM_NOTICE_TYPE" :value="detailData?.type" />
      </yx-info>
      <yx-info label="公告状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData?.status" />
      </yx-info>
      <yx-info label="备注" :value="detailData?.remark" />
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>
  </yx-detail-page>
</template>
