import { computed, onUnmounted, ref } from 'vue'
import { usePageRead } from './usePageRead'

/** 只在初次加载成功后创建内存快照。重试读取不覆盖已经可编辑的表单。 */
export function useFormDraft(snapshot: () => unknown) {
  const { loadState, readPage } = usePageRead()
  const original = ref<string>()
  const submitted = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  onUnmounted(() => clearTimeout(timer))

  // 成功提示显示期间仍锁住提交；页面提前卸载时取消延时返回。
  function finish(back: () => void) {
    submitted.value = true
    timer = setTimeout(back, 500)
  }
  const dirty = computed(() => !submitted.value && loadState.value === 'ready' && JSON.stringify(snapshot()) !== original.value)
  function prepare(fetchData: () => Promise<boolean>) {
    return readPage(async () => {
      if (!await fetchData()) return false
      original.value = JSON.stringify(snapshot())
      return true
    })
  }
  return { loadState, dirty, prepare, submitted, finish }
}
