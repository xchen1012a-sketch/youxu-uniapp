<script setup lang="ts">
import type { NotifyMessageRespVO } from '@/api/system/notify/message'
import { getMyNotifyMessagePage, updateAllNotifyMessageRead } from '@/api/system/notify/message'
import { usePagedList } from '@/hooks/usePagedList'
import { useInboxStore } from '@/store/inbox'
import { useWorkspaceStore } from '@/store/workspace'
import { messageText, shortTime } from '@/utils/mobile-view'

definePage({ style: { navigationStyle: 'custom', navigationBarTitleText: '消息 - 有序工作台' } })
const inbox = useInboxStore()
const workspace = useWorkspaceStore()
const active = ref(0)
const labels = computed(() => ['全部', inbox.unread ? `未读 ${inbox.unread}` : '未读', '公告', '系统'])
const pending = ref(false)
const { list, forbidden, pagingRef, queryList, reload: reloadList } = usePagedList<NotifyMessageRespVO>(page => getMyNotifyMessagePage({
  ...page,
  readStatus: active.value === 1 ? false : undefined,
  templateType: active.value > 1 ? active.value - 1 : undefined,
}))
const hasUpdates = ref(false)
let awayFromTop = false
function scroll(event: { detail: { scrollTop: number } } | { contentOffset: { y: number } }) {
  awayFromTop = ('detail' in event ? event.detail.scrollTop : Math.abs(event.contentOffset.y)) > 48
}
function reload() {
  hasUpdates.value = false
  awayFromTop = false
  reloadList()
}
function filterStatus(index: number) {
  if (active.value === index) return
  active.value = index
  reload()
}
let returning = false
let openedRevision = 0
function open(item: NotifyMessageRespVO) {
  if (pending.value || returning) return
  openedRevision = inbox.revision
  returning = true
  inbox.currentMessage = item
  uni.navigateTo({
    url: `/pages/message/detail?id=${item.id}`,
    fail() {
      returning = false
      inbox.currentMessage = undefined
    },
  })
}
async function markAll() {
  if (pending.value) return
  const scope = workspace.scope
  pending.value = true
  try {
    await updateAllNotifyMessageRead()
    if (scope !== workspace.scope) return
    uni.showToast({ title: '已全部设为已读' })
    void inbox.refresh()
    reload()
  } finally {
    pending.value = false
  }
}
let shown = false
let viewing = false
watch([() => inbox.unread, () => inbox.revision], () => {
  if (!viewing || pending.value || returning) return
  if (awayFromTop) hasUpdates.value = true
  else reload()
})
watch(() => workspace.scope, () => {
  active.value = 0
  list.value = []
  if (viewing && workspace.scope) reload()
})
onHide(() => {
  viewing = false
})
onShow(() => {
  viewing = true
  if (shown && (!returning || active.value === 1)) {
    reload()
  } else if (returning && openedRevision !== inbox.revision) {
    if (awayFromTop) hasUpdates.value = true
    else reload()
  }
  shown = true
  returning = false
})
</script>

<template>
  <yx-page title="消息" paging tab>
    <template #right>
      <wd-loading v-if="pending" />
      <view v-else-if="inbox.unread" class="yx-link" @click="markAll">
        全部已读
      </view>
    </template>
    <yx-filter-tabs :labels="labels" :active="active" @select="filterStatus" />
    <view v-if="hasUpdates" class="yx-link justify-center" @click="reload">
      消息有更新，点击刷新
    </view>
    <z-paging ref="pagingRef" v-model="list" :fixed="false" class="min-h-0 flex-1" :default-page-size="15" @scroll="scroll" @query="queryList">
      <template #empty="{ isLoadFailed }">
        <yx-state v-if="isLoadFailed && forbidden" title="暂无查看权限" message="如需访问，请联系管理员" />
        <yx-state v-else-if="isLoadFailed" title="消息加载失败" action="重试" @action="reload" />
        <yx-state
          v-else
          :title="active === 1 ? '已全部读完' : '暂无消息'" :icon="active === 1 ? 'check' : 'message'"
          :message="active === 1 ? '当前没有未读消息' : '收到新通知后会显示在这里'"
          :action="active ? '查看全部' : ''" @action="filterStatus(0)"
        />
      </template>
      <yx-section v-if="list.length">
        <yx-row
          v-for="(item, i) in list" :key="item.id" tall :title="item.templateNickname || '站内消息'"
          :time="shortTime(item.createTime)" :note="messageText(item.templateContent)" :strong="!item.readStatus" :divider="i > 0" @click="open(item)"
        >
          <template #leading>
            <yx-icon-tile :name="item.templateType === 1 ? 'sound' : 'notification'" :color="item.templateType === 1 ? '#ef8a15' : '#3378f6'" :size="82" :dot="!item.readStatus" />
          </template>
        </yx-row>
      </yx-section>
    </z-paging>
  </yx-page>
</template>
