<!-- 字典数据详情页 -->
<script lang="ts" setup>
import type { TagType } from '@wot-ui/ui/components/wd-tag/types'
import type { DictDataRespVO } from '@/api/system/dict/data'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteDictData, getDictData } from '@/api/system/dict/data'
import { useAccess } from '@/hooks/useAccess'
import { useDictStore } from '@/store/dict'
import { delay, navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '字典数据详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const COLOR_TYPE_MAP: Record<string, TagType> = {
  default: 'default',
  primary: 'primary',
  success: 'success',
  info: 'default',
  warning: 'warning',
  danger: 'danger',
} // 颜色类型 => wd-tag 的 type 映射

const { hasAccessByCodes } = useAccess()
const dialog = useDialog()
const toast = useToast()
const dictStore = useDictStore()
const detailData = ref<DictDataRespVO>()
const deleting = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/dict/index')
}

/** 获取标签类型 */
function getTagType(colorType: string): TagType {
  return COLOR_TYPE_MAP[colorType] || 'default'
}

/** 加载字典数据详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getDictData(id)
    return !!detailData.value
  })
}

/** 编辑字典数据 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-system/dict/data/form/index?id=${id}`,
  })
}

/** 删除字典数据 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该字典数据吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteDictData(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:dict-data:reload')
    void dictStore.refreshDictCache() // 同步字典缓存
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:dict-data:reload', getDetail)
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:dict-data:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="字典数据详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['system:dict:update']) ? '编辑字典数据' : ''"
    :can-delete="hasAccessByCodes(['system:dict:delete'])"
    @retry="getDetail" @back="handleBack"
    @primary="handleEdit" @delete="handleDelete"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="字典编码" :value="detailData?.id" />
      <yx-info label="字典类型" :value="detailData?.dictType" />
      <yx-info label="字典标签" :value="detailData?.label" />
      <yx-info label="字典键值" :value="detailData?.value" />
      <yx-info label="字典排序" :value="detailData?.sort" />
      <yx-info label="状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData?.status" />
      </yx-info>
      <yx-info label="颜色类型">
        <wd-tag v-if="detailData?.colorType" :type="getTagType(detailData.colorType)">
          {{ detailData.colorType }}
        </wd-tag>
      </yx-info>
      <yx-info label="CSS Class">
        <view v-if="detailData?.cssClass" class="rounded-4rpx px-8rpx py-2rpx text-24rpx text-white" :style="{ backgroundColor: detailData.cssClass }">
          {{ detailData.cssClass }}
        </view>
      </yx-info>
      <yx-info label="备注" :value="detailData?.remark" />
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>
  </yx-detail-page>
</template>
