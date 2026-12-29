import type { TenantRespVO } from '@/api/system/tenant'
import { features } from '@/config/features'
import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'
import { useDictStore, useUserStore } from '@/store'
import { useAccess } from './useAccess'

export function useTenantVisit() {
  const userStore = useUserStore()
  const dictStore = useDictStore()
  const toast = useToast()
  const dialog = useDialog()
  const { hasAccessByCodes } = useAccess()
  const canVisit = computed(() => features.tenant && hasAccessByCodes(['system:tenant:visit']))
  /** 切换当前访问的租户 */
  async function handleTenantConfirm(tenant: TenantRespVO) {
    const currentTenantId = userStore.visitTenantId || userStore.tenantId
    if (tenant.id === currentTenantId) {
      return
    }
    const restoreLoginTenant = tenant.id === userStore.tenantId
    try {
      await dialog.confirm({
        title: '切换租户',
        msg: restoreLoginTenant
          ? `确定恢复访问登录租户「${tenant.name}」吗？`
          : `确定切换至租户「${tenant.name}」吗？切换后业务数据将按该租户展示。`,
      })
    } catch {
      return
    }
    // 访问租户只切换数据上下文，用户与权限仍沿用登录租户
    userStore.setVisitTenantId(restoreLoginTenant ? null : tenant.id)
    uni.$emit('tenant:change')
    dictStore.clearDictCache()
    void dictStore.loadDictCacheWithRetry()
    toast.success(restoreLoginTenant ? '已恢复登录租户' : `已切换至${tenant.name}`)
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/index/index' })
    }, 500)
  }

  return { canVisit, handleTenantConfirm }
}
