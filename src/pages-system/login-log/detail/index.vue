<!-- 登录日志详情页 -->
<script lang="ts" setup>
import type { LoginLogRespVO } from '@/api/system/login-log'
import { usePageRead } from '@/hooks/usePageRead'

import { onMounted, ref } from 'vue'

import { getLoginLog } from '@/api/system/login-log'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '登录日志详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const detailData = ref<LoginLogRespVO>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/login-log/index')
}

/** 加载登录日志详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getLoginLog(id)
    return !!detailData.value
  })
}

/** 初始化 */
onMounted(getDetail)
</script>

<template>
  <yx-detail-page
    title="登录日志详情" :state="loadState" @retry="getDetail" @back="handleBack"
  >
    <!-- 详情内容 -->
    <view>
      <yx-section title="基本信息">
        <yx-info label="日志编号" :value="detailData?.id" />
        <yx-info label="登录类型">
          <dict-tag :type="DICT_TYPE.SYSTEM_LOGIN_TYPE" :value="detailData?.logType" />
        </yx-info>
        <yx-info label="用户名称" :value="detailData?.username" />
        <yx-info label="登录地址" :value="detailData?.userIp" />
        <yx-info label="浏览器" :value="detailData?.userAgent" />
        <yx-info label="登录结果">
          <dict-tag :type="DICT_TYPE.SYSTEM_LOGIN_RESULT" :value="detailData?.result" />
        </yx-info>
        <yx-info label="登录时间" :value="formatDateTime(detailData?.createTime)" />
      </yx-section>
    </view>
  </yx-detail-page>
</template>
