import type { AuthLoginReqVO, AuthRegisterReqVO, AuthSmsLoginReqVO, AuthSocialLoginReqVO, ILoginForm } from '@/api/login'
import type { AuthLoginRespVO } from '@/api/types/login'
import { computed, ref, watch } from 'vue'
import { useToast } from '@wot-ui/ui/components/wd-toast'
import { defineStore } from 'pinia'
import {
  getAuthPermissionInfo,
  register,
  refreshToken as renew,
  login as requestLogin,
  logout as requestLogout,
  socialLogin as requestSocialLogin,
  smsLogin,
} from '@/api/login'
import { getLastPage } from '@/utils'
import { toLoginPage } from '@/utils/toLoginPage'
import { useDictStore } from './dict'
import { useUserStore } from './user'

function complete(info?: AuthLoginRespVO) {
  return !!(info?.userId && info.accessToken && info.refreshToken && Number.isFinite(info.expiresTime))
}

export const useTokenStore = defineStore('token', () => {
  const toast = useToast()
  const user = useUserStore()
  const tokenInfo = ref<AuthLoginRespVO | null>(null)
  const now = ref(Date.now())
  let flight: { version: number, promise: Promise<AuthLoginRespVO> } | undefined

  function updateNowTime() {
    now.value = Date.now()
    return useTokenStore()
  }

  // 允许过期的访问令牌走续期，但拒绝只有令牌、没有对应用户的旧缓存。
  const hasLogin = computed(() => complete(tokenInfo.value) && tokenInfo.value.userId === user.userInfo.userId)
  const validToken = computed(() => hasLogin.value && now.value < tokenInfo.value.expiresTime ? tokenInfo.value.accessToken : '')

  function clearSession() {
    flight = undefined
    tokenInfo.value = null
    user.clearUserInfo()
    useDictStore().clearDictCache()
    uni.removeStorageSync('accessTokenExpireTime')
    uni.removeStorageSync('token')
    uni.$emit('auth:logout')
  }

  // 登录租户决定账号归属。切换访问租户仅使旧请求失效，不会注销账号。
  watch(() => user.tenantId, () => {
    if (tokenInfo.value) clearSession()
  }, { flush: 'sync' })

  function expireSession(version: number) {
    if (version !== user.sessionVersion() || !hasLogin.value) return
    clearSession()
    uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' })
    const page = getLastPage()
    const current = page?.$page?.fullPath || (page?.route ? `/${page.route}` : '')
    toLoginPage({ mode: 'reLaunch', queryString: current ? `?redirect=${encodeURIComponent(current)}` : '' })
  }

  async function authenticate(request: () => Promise<AuthLoginRespVO>, label: string) {
    if (tokenInfo.value) clearSession()
    else user.invalidateSession()
    const version = user.sessionVersion()
    const info = await request()
    user.assertSession(version)
    if (!complete(info)) throw new Error('登录信息不完整')

    // 临时令牌只用于本次权限查询。两份响应均有效后才发布并持久化会话。
    const permission = await getAuthPermissionInfo(info.accessToken)
    user.assertSession(version)
    if (!permission?.user || permission.user.id !== info.userId
      || !Array.isArray(permission.roles) || !Array.isArray(permission.permissions)) {
      toast.error('用户信息不存在，请重新登录')
      throw new Error('登录用户与权限信息不匹配')
    }
    toLoginPage.cancel()
    user.invalidateSession()
    user.setUserInfo(permission)
    now.value = Date.now()
    tokenInfo.value = info
    void useDictStore().loadDictCacheWithRetry()
    toast.success(`${label}成功`)
    return info
  }

  function login(form: ILoginForm) {
    if (form.type === 'register') return authenticate(() => register(form as AuthRegisterReqVO), '注册')
    if (form.type === 'sms') return authenticate(() => smsLogin(form as AuthSmsLoginReqVO), '登录')
    return authenticate(() => requestLogin(form as AuthLoginReqVO), '登录')
  }

  function socialLogin(data: AuthSocialLoginReqVO) {
    return authenticate(() => requestSocialLogin(data), '登录')
  }

  async function logout() {
    // 发出注销请求后立即隔离旧会话，断网也不等待超时才清理本地状态。
    if (hasLogin.value) void requestLogout().catch(() => {})
    clearSession()
  }

  async function refresh(version: number, info: AuthLoginRespVO) {
    try {
      const next = await renew(info.refreshToken)
      user.assertSession(version)
      if (!complete(next) || next.userId !== info.userId) throw new Error('续期响应不完整')
      now.value = Date.now()
      tokenInfo.value = next
      return next
    } catch (error) {
      // 服务端以业务码 400 表示无效刷新令牌，401 表示已过期；断网、超时和 5xx 留待下次重试。
      const failure = error as { code?: number, statusCode?: number }
      if (failure?.code === 400 || failure?.code === 401 || failure?.statusCode === 401) expireSession(version)
      throw error
    }
  }

  function refreshToken() {
    const version = user.sessionVersion()
    if (!hasLogin.value) return Promise.reject(new Error('请先登录'))
    if (flight?.version === version) return flight.promise
    const promise = refresh(version, tokenInfo.value).finally(() => {
      if (flight?.promise === promise) flight = undefined
    })
    flight = { version, promise }
    return promise
  }

  /** 文件传输与普通请求共享续期任务；失败时禁止带空凭据继续发起传输。 */
  async function tryGetValidToken() {
    const version = user.sessionVersion()
    updateNowTime()
    if (flight?.version === version || !validToken.value) await refreshToken()
    user.assertSession(version)
    if (!validToken.value) throw new Error('未取得有效的登录凭据')
    return validToken.value
  }

  return { login, socialLogin, logout, expireSession, hasLogin, refreshToken, tryGetValidToken, validToken, tokenInfo, updateNowTime }
}, {
  persist: {
    paths: ['tokenInfo'],
    afterRestore({ store }) {
      if (!store.hasLogin && (store.tokenInfo || useUserStore().userInfo.userId > 0)) {
        store.tokenInfo = null
        useUserStore().clearUserInfo()
        useDictStore().clearDictCache()
        uni.removeStorageSync('token')
      }
    },
  },
})
