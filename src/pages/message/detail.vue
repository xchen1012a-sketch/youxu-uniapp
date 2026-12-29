<script setup lang="ts">
import { getMyNotifyMessage, updateNotifyMessageRead, updateNotifyMessageUnread } from '@/api/system/notify/message'
import { useInboxStore } from '@/store/inbox'
import { navigateBackPlus } from '@/utils'
import { formatDateTime } from '@/utils/date'
import { usePageRead } from '@/hooks/usePageRead'
import { parseId } from '@/utils/id'
import { useWorkspaceStore } from '@/store/workspace'
import { messageKind, messageText } from '@/utils/mobile-view'

const props = defineProps<{ id?: string }>()
definePage({ style: { navigationStyle: 'custom', navigationBarTitleText: '消息详情 - 有序工作台' } })
const inbox = useInboxStore()
const workspace = useWorkspaceStore()
const { loadState, readPage } = usePageRead()
const data = computed(() => inbox.currentMessage)
const readFailed = ref(false)
const pending = ref(false)
const backUrl = '/pages/message/index'
function back() {
  navigateBackPlus(backUrl)
}
async function setRead(read: boolean) {
  const item = data.value
  if (!item || item.readStatus === read || pending.value) return
  pending.value = true
  try {
    if (read) await updateNotifyMessageRead(item.id)
    else await updateNotifyMessageUnread(item.id)
    if (item !== data.value) return
    readFailed.value = false
    item.readStatus = read
    item.readTime = read ? new Date() : undefined
    void inbox.refresh()
    if (!read) {
      back()
      uni.showToast({ title: '已标为未读' })
    }
  } catch {
    if (item === data.value) readFailed.value = true
  } finally {
    pending.value = false
  }
}
async function load() {
  const scope = workspace.scope
  const id = parseId(props.id)
  await readPage(async () => {
    if (!id) return false
    const detail = await getMyNotifyMessage(id)
    if (!detail || scope !== workspace.scope) return false
    if (data.value?.id === id) Object.assign(data.value, detail)
    else inbox.currentMessage = detail
    return true
  })
  if (scope === workspace.scope && loadState.value === 'ready') await setRead(true)
}
onMounted(load)
watch(() => workspace.scope, () => {
  loadState.value = 'missing'
})
</script>

<template>
  <yx-page title="消息详情" :back-url="backUrl">
    <yx-page-state v-if="loadState !== 'ready'" :state="loadState" @retry="load" @back="back" />
    <yx-section v-else-if="data">
      <view class="article">
        <view class="badge">
          {{ messageKind(data.templateType) }}
        </view>
        <view class="mb-16rpx mt-38rpx text-40rpx font-bold">
          {{ data.templateNickname || '站内消息' }}
        </view>
        <view class="yx-muted pb-32rpx text-26rpx">
          {{ formatDateTime(data.createTime) }}
        </view>
        <view class="copy">
          {{ messageText(data.templateContent) }}
        </view>
        <view class="flex items-center justify-between pt-22rpx">
          <view class="yx-muted flex items-center gap-12rpx">
            <wd-icon v-if="data.readStatus" name="check" color="#19a383" />
            {{ data.readStatus ? '已读' : '未读' }}
          </view>
          <wd-loading v-if="pending" />
          <view v-else class="yx-link" @click="setRead(!data.readStatus)">
            {{ readFailed ? '重试' : data.readStatus ? '标为未读' : '标为已读' }}
          </view>
        </view>
      </view>
    </yx-section>
    <yx-footer>
      <wd-button type="primary" block @click="back">
        返回列表
      </wd-button>
    </yx-footer>
  </yx-page>
</template>

<style scoped>
.article {
  padding: 46rpx 40rpx;
  word-break: break-all;
}
.badge {
  display: inline-block;
  background: var(--yx-tint);
  color: var(--yx-accent);
  font-weight: 650;
  padding: 8rpx 24rpx;
  border-radius: 12rpx;
}
.copy {
  border-block: 1px solid var(--yx-line);
  padding: 48rpx 0;
  min-height: 44vh;
  box-sizing: border-box;
  font-size: 31rpx;
  line-height: 1.94;
  white-space: pre-wrap;
}
</style>
