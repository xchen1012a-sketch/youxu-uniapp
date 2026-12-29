import type { NotifyMessageRespVO } from '@/api/system/notify/message'
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { getUnreadNotifyMessageCount } from '@/api/system/notify/message'
import { useWorkspaceStore } from './workspace'

export const useInboxStore = defineStore('inbox', () => {
  const workspace = useWorkspaceStore()
  const unread = ref(0)
  const revision = ref(0)
  // 仅在内存中传递我的消息，避免在 URL 中携带正文或调用管理员详情接口。
  const currentMessage = ref<NotifyMessageRespVO>()
  let version = 0
  watch(() => workspace.scope, () => {
    version++
    unread.value = 0
    currentMessage.value = undefined
  }, { flush: 'sync' })

  async function refresh() {
    if (!workspace.scope) return
    const current = ++version
    try {
      const count = await getUnreadNotifyMessageCount()
      if (version === current) unread.value = count
    } catch {
      // 角标不是进入页面的前置条件，下一次显示页面时重试。
    }
  }
  return { unread, revision, currentMessage, refresh }
})
