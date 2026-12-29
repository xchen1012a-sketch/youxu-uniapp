<script lang="ts" setup>
import type { NotifyMessageRespVO } from '@/api/system/notify/message'

import { ref } from 'vue'

import { getDictLabel } from '@/hooks/useDict'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

const visible = ref(false)
const detailData = ref<NotifyMessageRespVO>()

/** 打开弹窗 */
function open(data: NotifyMessageRespVO) {
  detailData.value = data
  visible.value = true
}

/** 关闭弹窗 */
function close() {
  visible.value = false
}

defineExpose({ open, close })
</script>

<template>
  <wd-popup v-model="visible" position="bottom" custom-style="border-radius: 36rpx 36rpx 0 0" safe-area-inset-bottom @close="close">
    <scroll-view v-if="detailData" scroll-y class="article">
      <view class="p-40rpx">
        <view class="flex items-center justify-between">
          <wd-tag type="primary" variant="plain">
            {{ getDictLabel(DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE, detailData.templateType) || '站内消息' }}
          </wd-tag>
          <view class="p-12rpx" @click="close">
            <wd-icon name="close" size="40rpx" />
          </view>
        </view>
        <view class="mt-36rpx text-40rpx font-bold">
          {{ detailData.templateNickname }}
        </view>
        <view class="yx-muted mt-16rpx text-26rpx">
          {{ formatDateTime(detailData.createTime) }}
        </view>
        <view class="my-48rpx whitespace-pre-wrap text-30rpx leading-56rpx">
          {{ detailData.templateContent }}
        </view>
        <text class="yx-muted text-24rpx">{{ detailData.readStatus ? `已读 ${formatDateTime(detailData.readTime)}` : '未读' }}</text>
      </view>
    </scroll-view>
  </wd-popup>
</template>

<style scoped>
.article {
  height: 70vh;
  color: var(--yx-ink);
  word-break: break-all;
  background: var(--yx-surface);
}
</style>
