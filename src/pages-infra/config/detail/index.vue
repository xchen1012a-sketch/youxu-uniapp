<!-- 参数配置详情页 -->
<script lang="ts" setup>
import type { ConfigRespVO } from '@/api/infra/config'
import { usePageRead } from '@/hooks/usePageRead'

import { onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteConfig, getConfig } from '@/api/infra/config'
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
    navigationBarTitleText: '参数配置详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const detailData = ref<ConfigRespVO>()
const deleting = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/config/index')
}

/** 加载参数配置详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getConfig(id)
    return !!detailData.value
  })
}

/** 编辑参数配置 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-infra/config/form/index?id=${id}`,
  })
}

/** 删除参数配置 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该参数配置吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteConfig(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('infra:config:reload')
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
    title="参数配置详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['infra:config:update']) ? '编辑参数配置' : ''"
    :can-delete="hasAccessByCodes(['infra:config:delete'])"
    @retry="getDetail" @back="handleBack"
    @primary="handleEdit" @delete="handleDelete"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="参数主键" :value="detailData?.id" />
      <yx-info label="参数分类" :value="detailData?.category" />
      <yx-info label="参数名称" :value="detailData?.name" />
      <yx-info label="参数键名" :value="detailData?.key" />
      <yx-info label="参数键值" :value="detailData?.value" />
      <yx-info label="是否可见">
        <dict-tag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="detailData?.visible" />
      </yx-info>
      <yx-info label="系统内置">
        <dict-tag :type="DICT_TYPE.INFRA_CONFIG_TYPE" :value="detailData?.type" />
      </yx-info>
      <yx-info label="备注" :value="detailData?.remark" />
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>
  </yx-detail-page>
</template>
