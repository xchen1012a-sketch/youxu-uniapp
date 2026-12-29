import type { PageParam, PageResult } from '@/http/types'
import type { Ref } from 'vue'
import { onUnmounted, ref, shallowRef } from 'vue'
import { loadFailure } from '@/utils/view-state'
import { latestRequest } from '@/utils/latest-request'

/** 页面负责过滤条件；组合函数只负责 z-paging 的生命周期与并发顺序。 */
export function usePagedList<T>(request: (page: Required<PageParam>) => Promise<PageResult<T>>) {
  const list = ref<T[]>([]) as Ref<T[]>
  const total = ref<number>()
  const forbidden = ref(false)
  const pagingRef = shallowRef<ZPagingRef<T>>()
  const task = latestRequest<PageResult<T>>(
    (data) => {
      forbidden.value = false
      total.value = data.total
      pagingRef.value?.completeByTotal(data.list, data.total)
    },
    (error) => {
      forbidden.value = loadFailure(error) === 'forbidden'
      pagingRef.value?.complete(false)
    },
  )
  function queryList(pageNo: number, pageSize: number) {
    return task.run(() => request({ pageNo, pageSize }))
  }
  function reload() {
    total.value = undefined
    task.invalidate()
    pagingRef.value?.reload()
  }
  onUnmounted(task.invalidate)
  return { list, total, forbidden, pagingRef, queryList, reload }
}
