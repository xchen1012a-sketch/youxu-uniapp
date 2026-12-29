import { ref } from 'vue'

/**
 * 筛选面板的关闭按钮和遮罩表示取消；搜索/重置由调用页自行提交。
 * 现有筛选值为标量或日期区间，区间单独复制，保留 undefined 和数字零。
 */
export function useFilterDraft(data: object) {
  const visible = ref(false)
  let snapshot: Record<string, unknown> = {}
  function toggle(open: boolean) {
    if (open) {
      snapshot = Object.fromEntries(Object.entries(data).map(([key, value]) =>
        [key, Array.isArray(value) ? [...value] : value]))
    } else {
      for (const key of Object.keys(data)) {
        if (!(key in snapshot)) Reflect.deleteProperty(data, key)
      }
      Object.assign(data, snapshot)
    }
    visible.value = open
  }
  return { visible, toggle }
}
