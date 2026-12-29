<!-- 三方用户详情页 -->
<script lang="ts" setup>
import type { SocialUserRespVO } from '@/api/system/social/user'
import { usePageRead } from '@/hooks/usePageRead'

import { onMounted, ref } from 'vue'

import { useToast } from '@wot-ui/ui/components/wd-toast'

import { getSocialUser } from '@/api/system/social/user'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '三方用户详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const detailData = ref<SocialUserRespVO>()

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/social/index')
}

/** 加载三方用户详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getSocialUser(id)
    return !!detailData.value
  })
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

/** 初始化 */
onMounted(getDetail)
</script>

<template>
  <yx-detail-page
    title="三方用户详情" :state="loadState" @retry="getDetail" @back="handleBack"
  >
    <!-- 详情内容 -->
    <view>
      <yx-section title="基本信息">
        <yx-info label="三方平台">
          <dict-tag :type="DICT_TYPE.SYSTEM_SOCIAL_TYPE" :value="detailData?.type" />
        </yx-info>
        <yx-info label="用户昵称" :value="detailData?.nickname" />
        <yx-info v-if="detailData?.avatar" label="用户头像">
          <wd-img :src="detailData.avatar" width="120rpx" height="120rpx" mode="aspectFill" round enable-preview />
        </yx-info>
        <yx-info label="社交 openid" link @click="handleCopyText(detailData?.openid, '社交 openid')">
          <view class="break-all text-right">
            {{ detailData?.openid }}
          </view>
        </yx-info>
        <yx-info label="社交 token" link @click="handleCopyText(detailData?.token, '社交 token')">
          <view class="break-all text-right">
            {{ detailData?.token }}
          </view>
        </yx-info>
        <yx-info label="原始 Token 数据" link @click="handleCopyText(detailData?.rawTokenInfo, '原始 Token 数据')">
          <view class="break-all text-right">
            {{ detailData?.rawTokenInfo }}
          </view>
        </yx-info>
        <yx-info label="原始 User 数据" link @click="handleCopyText(detailData?.rawUserInfo, '原始 User 数据')">
          <view class="break-all text-right">
            {{ detailData?.rawUserInfo }}
          </view>
        </yx-info>
        <yx-info label="最后一次的认证 code" :value="detailData?.code" />
        <yx-info label="最后一次的认证 state" :value="detailData?.state" />
        <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
        <yx-info label="更新时间" :value="formatDateTime(detailData?.updateTime)" />
      </yx-section>
    </view>
  </yx-detail-page>
</template>
