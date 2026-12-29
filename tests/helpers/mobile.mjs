import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { afterEach, before } from 'node:test'
import { createPinia, setActivePinia } from 'pinia'
import { createPersistedState } from 'pinia-plugin-persistedstate'
import ts from 'typescript'
import { createSSRApp } from 'vue'

// 在 Node 中加载实际请求层和 Pinia；只替换平台、环境变量和 UI 边界。
const root = new URL('../../src/', import.meta.url)
const stubs = new Map([
  ['@/store', 'export * from \'@/store/user\';export * from \'@/store/token\';export * from \'@/store/dict\''],
  ['@/utils', 'export const getLastPage = () => undefined, getEnvBaseUrl = () => \'https://example.org/admin-api\', decodeUrlText = decodeURIComponent'],
  ['@/utils/toLoginPage', 'export const toLoginPage = Object.assign(() => uni.redirects++, { cancel() {}, flush() {} })'],
  ['@/utils/encrypt', 'export const ApiEncrypt = { getEncryptHeader: () => \'X-Api-Encrypt\' }'],
  ['@wot-ui/ui/components/wd-toast', 'export const useToast = () => ({ success() {}, error() {} })'],
  ['@uni-helper/uni-env', 'export const isH5 = true, isMpWeixin = false'],
])
const env = {
  VITE_APP_TENANT_ENABLE: 'true',
  VITE_APP_PROXY_ENABLE: 'false',
  VITE_APP_PROXY_PREFIX: '/admin-api',
}
const hooks = registerHooks({
  resolve(id, context, next) {
    if (stubs.has(id)) return { url: `data:text/javascript,${encodeURIComponent(stubs.get(id))}`, shortCircuit: true }
    if (id.startsWith('@/') || (id.startsWith('.') && context.parentURL?.startsWith(root.href))) {
      const target = id.startsWith('@/') ? new URL(id.slice(2), root) : new URL(id, context.parentURL)
      for (const suffix of ['.ts', '/index.ts']) {
        const url = new URL(target.href + suffix)
        if (existsSync(url)) return { url: url.href, shortCircuit: true }
      }
    }
    return next(id, context)
  },
  load(url, context, next) {
    if (!url.startsWith(root.href) || !url.endsWith('.ts')) return next(url, context)
    const code = readFileSync(new URL(url), 'utf8')
      .replace(/\/\/ #ifndef H5[\s\S]*?\/\/ #endif/g, '')
      .replaceAll('import.meta.env', `(${JSON.stringify(env)})`)
    const source = ts.transpileModule(code, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    }).outputText
    return { format: 'module', source, shortCircuit: true }
  },
})

export const mobile = {}
before(async () => {
  try {
    Object.assign(mobile, ...await Promise.all([
      import('@/store'),
      import('@/http/interceptor'),
      import('@/http/http'),
      import('@/api/infra/file'),
      import('@/utils/download'),
      import('@/store/workspace'),
    ]))
  } finally {
    hooks.deregister()
  }
})

export const tick = () => new Promise(resolve => setImmediate(resolve))
export function credentials(id, token = 'first', expiresTime = Date.now() + 60000) {
  return {
    userId: id,
    accessToken: token,
    refreshToken: `r${id}`,
    expiresTime,
  }
}
export const profile = id => ({ user: { id }, roles: ['staff'], permissions: ['example:read'] })
export function respond(req, data, code = 0, statusCode = 200) {
  req.success({ data: { code, data }, statusCode, header: {} })
}

const previous = globalThis.uni
afterEach(() => {
  setActivePinia(undefined)
  if (previous) globalThis.uni = previous
  else delete globalThis.uni
})

export function setup(_test, storage = new Map(), autoDict = true) {
  const { requestInterceptor, useTokenStore, useUserStore } = mobile
  const pending = []
  const interceptors = {}
  function dispatch(req, kind) {
    interceptors[kind].invoke(req)
    if (autoDict && req.url.includes('/system/dict-data/simple-list')) respond(req, [])
    else pending.push(req)
    return {}
  }
  globalThis.uni = {
    redirects: 0,
    getStorageSync: key => storage.get(key),
    setStorageSync: (key, value) => storage.set(key, value),
    removeStorageSync: key => storage.delete(key),
    addInterceptor(key, impl) { interceptors[key] = impl },
    request: req => dispatch(req, 'request'),
    uploadFile: req => dispatch(req, 'uploadFile'),
    $emit() {},
    hideToast() {},
    showToast() {},
  }
  const pinia = createPinia()
  pinia.use(createPersistedState({ storage: { getItem: uni.getStorageSync, setItem: uni.setStorageSync } }))
  createSSRApp({}).use(pinia)
  setActivePinia(pinia)
  requestInterceptor.install()
  const token = useTokenStore()
  const user = useUserStore()
  if (!user.tenantId) user.setTenantId(1)
  function take(name) {
    const i = pending.findIndex(r => r.url.split('?')[0].endsWith(`/${name}`))
    assert.notEqual(i, -1, `缺少请求：${name}`)
    return pending.splice(i, 1)[0]
  }
  async function login(id = 1) {
    const done = token.login({ type: 'username' })
    respond(take('login'), credentials(id))
    await tick()
    respond(take('get-permission-info'), profile(id))
    await done
  }
  return { token, user, pending, take, login, storage }
}
