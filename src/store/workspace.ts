import type { WorkspacePrefs } from '@/api/system/user/workspace'
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { getWorkspace, updateWorkspace } from '@/api/system/user/workspace'
import { scopeKey } from '@/utils/workspace'
import { useUserStore } from './user'

function fields(data: WorkspacePrefs): WorkspacePrefs {
  const result: WorkspacePrefs = {}
  if (Array.isArray(data.favorites)) result.favorites = data.favorites
  if (Array.isArray(data.stars)) result.stars = data.stars
  if (Array.isArray(data.recent)) result.recent = data.recent.slice(0, 12)
  return result
}

export const useWorkspaceStore = defineStore('workspace', () => {
  const user = useUserStore()
  const scope = computed(() => scopeKey(user.userInfo.userId, user.tenantId, user.visitTenantId))
  const prefs = ref<WorkspacePrefs>({})
  const storageKey = computed(() => `youxu:workspace:v1:${scope.value}`)
  let generation = 0
  let syncing: Promise<void> | undefined
  let pending: WorkspacePrefs = {}
  const pendingKey = computed(() => `${storageKey.value}:pending`)
  watch(scope, (value) => {
    generation++
    syncing = undefined
    pending = value ? fields(uni.getStorageSync(pendingKey.value) || {}) : {}
    const cached = value ? uni.getStorageSync(storageKey.value) : null
    prefs.value = cached && typeof cached === 'object' ? cached : {}
  }, { immediate: true, flush: 'sync' })

  // 兼容登录租户原有菜单记录，不将它们带入代访租户。
  const useLegacy = computed(() => !user.visitTenantId && user.menuOwner === `${user.tenantId ?? ''}:${user.userInfo.userId}`)
  const favorites = computed(() => Array.isArray(prefs.value.favorites)
    ? prefs.value.favorites
    : useLegacy.value && user.favoriteMenus.length ? user.favoriteMenus : undefined)
  const recent = computed(() => Array.isArray(prefs.value.recent)
    ? prefs.value.recent
    : useLegacy.value ? user.recentMenus : [])
  const stars = computed(() => Array.isArray(prefs.value.stars) ? prefs.value.stars : [])

  // 每个账号单独排队。读取期间的操作优先于远端，写入期间的新操作留到下一轮。
  function sync(pull = true) {
    if (!scope.value) return
    if (!syncing) {
      const owner = generation
      syncing = flushChanges(owner, pull).finally(() => {
        if (owner === generation) syncing = undefined
      })
    }
    return syncing
  }
  async function flushChanges(owner: number, pull: boolean) {
    try {
      if (pull) {
        const remote = await getWorkspace()
        if (generation !== owner) return
        if (remote) {
          prefs.value = { ...fields(remote), ...pending }
          uni.setStorageSync(storageKey.value, prefs.value)
        } else {
          // 首次使用，将当前账号的旧缓存迁移一次，区分未设置与主动清空。
          pending = fields({ favorites: favorites.value, recent: recent.value, stars: stars.value })
        }
      }
      while (Object.keys(pending).length) {
        const patch = pending
        await updateWorkspace(patch)
        if (generation !== owner) return
        for (const key of Object.keys(patch) as (keyof WorkspacePrefs)[]) {
          if (pending[key] === patch[key]) delete pending[key]
        }
        uni.setStorageSync(pendingKey.value, pending)
      }
    } catch {
      if (owner === generation && Object.keys(pending).length) {
        uni.setStorageSync(pendingKey.value, pending)
      }
    }
  }

  async function save(data: WorkspacePrefs, feedback?: string) {
    const owner = generation
    if (!scope.value) return
    prefs.value = { ...prefs.value, ...data }
    pending = { ...pending, ...data }
    uni.setStorageSync(storageKey.value, prefs.value)
    uni.setStorageSync(pendingKey.value, pending)
    await sync(false)
    if (feedback && owner === generation) {
      const offline = Object.keys(data).some(key => key in pending)
      uni.showToast({ title: offline ? '已存本机，联网后重试同步' : feedback, icon: 'none' })
    }
  }
  function visit(key: string) {
    void save({ recent: [key, ...recent.value.filter(item => item !== key)].slice(0, 8) })
  }
  return { scope, prefs, favorites, recent, stars, save, visit, sync }
})
