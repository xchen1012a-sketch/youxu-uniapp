type Environment = Record<string, string | undefined>

/** 开发、构建和实际运行使用同样的布尔语义，配置错误时只报告键名。 */
export function readFeatures(env: Environment) {
  function flag(name: string, fallback: boolean) {
    const key = `VITE_APP_${name}_ENABLE`
    const value = env[key]
    if (value === undefined) return fallback
    if (value === 'true' || value === 'false') return value === 'true'
    throw new Error(`${key} 只接受 true 或 false`)
  }
  return {
    tenant: flag('TENANT', true),
    captcha: flag('CAPTCHA', false),
    proxy: flag('PROXY', false),
    register: flag('REGISTER', true),
    sms: flag('SMS', true),
    social: flag('SOCIAL', true),
  }
}

/** 供发布流水线单独调用，本地演示构建仍可连接开发后端。 */
export function checkDeployment(platform: string, env: Environment) {
  if (!['h5', 'app', 'mp-weixin'].includes(platform)) throw new Error('请选择 h5、app 或 mp-weixin')
  const flags = readFeatures(env)
  const key = platform === 'mp-weixin' && env.VITE_SERVER_BASEURL__WEIXIN_RELEASE
    ? 'VITE_SERVER_BASEURL__WEIXIN_RELEASE'
    : 'VITE_SERVER_BASEURL'
  const raw = env[key] || ''
  const url = URL.canParse(raw) ? new URL(raw) : null
  if (!url || url.protocol !== 'https:' || url.username || url.password || url.search || url.hash
    || !url.pathname.endsWith('/admin-api') || /(?:^|\.)(?:localhost|example\.com)$|^127\.|^0\.0\.0\.0$|^\[::1\]$/i.test(url.hostname)) {
    throw new Error(`${key} 请配置实际的 HTTPS 接口地址，以 /admin-api 结尾`)
  }
  if (flags.proxy && platform === 'h5') throw new Error('正式 H5 请禁用 VITE_APP_PROXY_ENABLE 开发代理')
  if (env.VITE_APP_DEFAULT_LOGIN_USERNAME || env.VITE_APP_DEFAULT_LOGIN_PASSWORD) throw new Error('生产构建请移除登录预填配置')
  if (platform === 'mp-weixin' && !/^wx[\da-f]{16}$/i.test(env.VITE_WX_APPID || '')) throw new Error('请配置 VITE_WX_APPID')
  if (platform === 'app' && !env.VITE_UNI_APPID?.trim()) throw new Error('请配置 VITE_UNI_APPID')
}
