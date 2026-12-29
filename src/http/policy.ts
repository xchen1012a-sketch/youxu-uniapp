import type { CustomRequestOptions } from './types'
import { getEnvBaseUrl } from '@/utils'

const tenantLookup = new Set([
  '/system/tenant/simple-list',
  '/system/tenant/get-id-by-name',
  '/system/tenant/get-by-website',
])
const anonymous = new Set([
  '/system/auth/login',
  '/system/auth/register',
  '/system/auth/sms-login',
  '/system/auth/send-sms-code',
  '/system/auth/reset-password',
  '/system/auth/social-auth-redirect',
  '/system/auth/social-login',
  '/system/auth/refresh-token',
  '/system/captcha/get',
  '/system/captcha/check',
])

/** 拼接代理地址之前，注入请求头与决定 401 是否可重试使用同一份判定。 */
export function requestPolicy(options: Pick<CustomRequestOptions, 'url' | 'header' | 'isExternal'>) {
  const base = getEnvBaseUrl().replace(/\/+$/, '')
  const url = options.url.split(/[?#]/, 1)[0]
  const relative = url.startsWith('/') && !url.startsWith('//')
  const external = options.isExternal || !(relative || url === base || url.startsWith(`${base}/`))
  const path = relative ? url : url.slice(base.length)
  const lookup = tenantLookup.has(path)
  const skip = external || lookup || anonymous.has(path) || options.header?.isToken === false
  // 登录事务查询权限时显式传入临时令牌，不得替换为旧账号令牌，也不走自动续期。
  const explicit = !!(options.header?.Authorization || options.header?.authorization)
  return {
    external,
    lookup,
    skip,
    attach: !skip && !explicit,
    retry: !skip && !explicit && path !== '/system/auth/logout',
  }
}
