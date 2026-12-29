import type { PageState } from '@/utils/view-state'
import { onUnmounted, ref } from 'vue'
import { loadFailure } from '@/utils/view-state'

/** 详情和表单统一处理初次读取、重试、权限不足及记录已删除；连续刷新时合并请求。 */
export function usePageRead(initial: PageState = 'loading') {
  const loadState = ref<PageState>(initial)
  let active = true
  let running = false
  let queued = false
  onUnmounted(() => {
    active = false
  })
  async function readPage(load: () => Promise<boolean>) {
    if (running) {
      queued = true
      return
    }
    running = true
    do {
      queued = false
      loadState.value = 'loading'
      try {
        const found = await load()
        if (active) loadState.value = found ? 'ready' : 'missing'
      } catch (error) {
        if (active) loadState.value = loadFailure(error)
      }
      if (!active) break
    } while (queued)
    running = false
  }
  return { loadState, readPage }
}
