<!-- 代码生成详情页 -->
<script lang="ts" setup>
import type { CodegenDetailRespVO } from '@/api/infra/codegen'
import { usePageRead } from '@/hooks/usePageRead'

import { onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteCodegenTable, getCodegenDetail, syncCodegenFromDB } from '@/api/infra/codegen'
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
    navigationBarTitleText: '代码生成详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const detailData = ref<CodegenDetailRespVO>() // 详情数据：表定义和字段定义
const deleting = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/codegen/index')
}

/** 加载代码生成详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getCodegenDetail(id)
    return !!detailData.value
  })
}

/** 编辑表信息 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({ url: `/pages-infra/codegen/form/index?id=${id}` })
}

/** 编辑字段配置 */
function handleColumns() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({ url: `/pages-infra/codegen/columns/index?id=${id}` })
}

/** 预览生成代码 */
function handlePreview() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({ url: `/pages-infra/codegen/preview/index?id=${id}` })
}

/** 同步数据库的表和字段定义 */
async function handleSync() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({ title: '提示', msg: '确定要根据数据库表同步字段定义吗？' })
  } catch {
    return
  }
  // 发起同步
  await syncCodegenFromDB(id)
  await getDetail()
  toast.success('同步成功')
  uni.$emit('infra:codegen:reload')
}

/** 删除代码生成 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({ title: '提示', msg: '确定要删除该代码生成配置吗？' })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteCodegenTable(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('infra:codegen:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onShow(getDetail)
const tools = computed(() => {
  const actions = []
  if (hasAccessByCodes(['infra:codegen:preview'])) actions.push({ name: '预览', value: 'preview' })
  if (hasAccessByCodes(['infra:codegen:update'])) actions.push({ name: '同步', value: 'sync' })
  return actions
})
</script>

<template>
  <yx-detail-page
    title="代码生成详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['infra:codegen:update']) ? '编辑代码生成' : ''"
    :can-delete="hasAccessByCodes(['infra:codegen:delete'])"
    :actions="tools" @retry="getDetail"
    @back="handleBack" @primary="handleEdit"
    @delete="handleDelete" @select="$event.item.value === 'preview' ? handlePreview() : handleSync()"
  >
    <!-- 详情内容 -->
    <view>
      <!-- 基本信息 -->
      <yx-section title="基本信息">
        <yx-info label="表名称" :value="detailData?.table?.tableName" />
        <yx-info label="表描述" :value="detailData?.table?.tableComment" />
        <yx-info label="实体类名" :value="detailData?.table?.className" />
        <yx-info label="类描述" :value="detailData?.table?.classComment" />
        <yx-info label="模块名" :value="detailData?.table?.moduleName" />
        <yx-info label="业务名" :value="detailData?.table?.businessName" />
        <yx-info label="作者" :value="detailData?.table?.author" />
        <yx-info label="模板类型">
          <dict-tag :type="DICT_TYPE.INFRA_CODEGEN_TEMPLATE_TYPE" :value="detailData?.table?.templateType" />
        </yx-info>
        <yx-info label="生成场景">
          <dict-tag :type="DICT_TYPE.INFRA_CODEGEN_SCENE" :value="detailData?.table?.scene" />
        </yx-info>
        <yx-info label="前端类型">
          <dict-tag :type="DICT_TYPE.INFRA_CODEGEN_FRONT_TYPE" :value="detailData?.table?.frontType" />
        </yx-info>
        <yx-info label="备注" :value="detailData?.table?.remark" />
        <yx-info label="创建时间" :value="formatDateTime(detailData?.table?.createTime)" />
      </yx-section>

      <!-- 字段定义 -->
      <view class="mt-20rpx flex items-center justify-between px-24rpx py-16rpx">
        <text class="yx-secondary text-28rpx">字段定义（{{ detailData?.columns.length ?? 0 }}）</text>
        <text
          v-if="hasAccessByCodes(['infra:codegen:update'])"
          class="yx-accent text-26rpx"
          @click="handleColumns"
        >
          编辑字段
        </text>
      </view>
      <view class="px-24rpx pb-24rpx">
        <view
          v-for="col in detailData?.columns"
          :key="col.id"
          class="yx-surface mb-20rpx overflow-hidden rounded-12rpx shadow-sm"
        >
          <view class="p-24rpx">
            <view class="mb-12rpx flex items-center justify-between">
              <view class="yx-ink min-w-0 flex-1 truncate text-30rpx font-semibold">
                {{ col.javaField }}
                <text class="yx-secondary ml-8rpx text-24rpx font-normal">{{ col.columnName }}</text>
              </view>
              <wd-tag v-if="col.primaryKey" custom-class="ml-16rpx shrink-0" type="warning" plain>
                主键
              </wd-tag>
            </view>
            <view v-if="col.columnComment" class="yx-muted mb-12rpx text-26rpx">
              {{ col.columnComment }}
            </view>
            <view class="yx-muted mb-8rpx flex items-center text-26rpx">
              <text class="yx-secondary mr-8rpx shrink-0">Java 类型：</text>
              <text class="min-w-0 flex-1 truncate">{{ col.javaType }}</text>
              <text class="yx-secondary mx-8rpx shrink-0">DB：</text>
              <text class="shrink-0">{{ col.dataType }}</text>
            </view>
            <view v-if="col.dictType" class="yx-muted mb-8rpx flex items-center text-26rpx">
              <text class="yx-secondary mr-8rpx shrink-0">字典：</text>
              <text class="min-w-0 flex-1 truncate">{{ col.dictType }}</text>
            </view>
            <view class="mt-12rpx flex flex-wrap gap-12rpx">
              <wd-tag v-if="col.createOperation" custom-class="!mr-0" type="primary" plain>
                新增
              </wd-tag>
              <wd-tag v-if="col.updateOperation" custom-class="!mr-0" type="primary" plain>
                修改
              </wd-tag>
              <wd-tag v-if="col.listOperationResult" custom-class="!mr-0" type="primary" plain>
                列表
              </wd-tag>
              <wd-tag v-if="col.listOperation" custom-class="!mr-0" type="primary" plain>
                查询
              </wd-tag>
            </view>
          </view>
        </view>
      </view>
    </view>
  </yx-detail-page>
</template>
