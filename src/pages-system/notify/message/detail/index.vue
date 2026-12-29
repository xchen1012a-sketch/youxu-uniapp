<!-- 站内信详情页 -->
<script lang="ts" setup>
import type { NotifyMessageRespVO } from '@/api/system/notify/message'
import { usePageRead } from '@/hooks/usePageRead'

import { onMounted, ref } from 'vue'

import { getNotifyMessage } from '@/api/system/notify/message'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '站内信详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const detailData = ref<NotifyMessageRespVO>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/notify/index')
}

/** 加载站内信详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getNotifyMessage(id)
    return !!detailData.value
  })
}

/** 格式化模版参数 */
function formatTemplateParams(params: any) {
  if (!params) {
    return ''
  }
  try {
    return typeof params === 'string' ? params : JSON.stringify(params)
  } catch {
    return ''
  }
}

/** 初始化 */
onMounted(getDetail)
</script>

<template>
  <yx-detail-page
    title="站内信详情" :state="loadState" @retry="getDetail" @back="handleBack"
  >
    <!-- 详情内容 -->
    <view>
      <yx-section title="基本信息">
        <yx-info label="编号" :value="detailData?.id" />
        <yx-info label="用户类型">
          <dict-tag :type="DICT_TYPE.USER_TYPE" :value="detailData?.userType" />
        </yx-info>
        <yx-info label="用户编号" :value="detailData?.userId" />
        <yx-info label="模版编号" :value="detailData?.templateId" />
        <yx-info label="模板编码" :value="detailData?.templateCode" />
        <yx-info label="发送人名称" :value="detailData?.templateNickname" />
        <yx-info label="模版内容" :value="detailData?.templateContent" />
        <yx-info label="模版参数" :value="formatTemplateParams(detailData?.templateParams)" />
        <yx-info label="模版类型">
          <dict-tag :type="DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE" :value="detailData?.templateType" />
        </yx-info>
        <yx-info label="是否已读">
          <dict-tag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="detailData?.readStatus" />
        </yx-info>
        <yx-info label="阅读时间" :value="formatDateTime(detailData?.readTime)" />
        <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
      </yx-section>
    </view>
  </yx-detail-page>
</template>
