import { features } from '@/config/features'
import { getTenantSimpleList } from '@/api/login'
import { useUserStore } from '@/store/user'

export function useTeamName() {
  const user = useUserStore()
  const name = ref('')
  const enabled = features.tenant
  watch(() => user.visitTenantId || user.tenantId, async (id, _, onCleanup) => {
    name.value = ''
    if (!enabled || !id) return
    let valid = true
    onCleanup(() => {
      valid = false
    })
    try {
      const teams = await getTenantSimpleList()
      if (valid) name.value = teams.find(team => team.id === id)?.name || ''
    } catch {
      // 团队名称是辅助信息，不影响页面主体。
    }
  }, { immediate: true })
  return name
}
