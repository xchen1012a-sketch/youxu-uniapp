/* eslint-disable brace-style */
import { features } from '@/config/features'
import { isMp } from '@uni-helper/uni-env'

/**
 * 路由拦截，通常也是登录拦截
 * 黑、白名单的配置，请看 config.ts 文件， EXCLUDE_LOGIN_PATH_LIST
 */
import { useTokenStore } from '@/store/token'
import { isPageTabbar, tabbarStore } from '@/tabbar/store'
import { getAllPages, getLastPage, HOME_PAGE, parseUrlToObj } from '@/utils/index'
import { toLoginPage } from '@/utils/toLoginPage'

import { CODE_LOGIN_PAGE, EXCLUDE_LOGIN_PATH_LIST, FORGET_PASSWORD_PAGE, isNeedLoginMode, LOGIN_PAGE, LOGIN_PAGE_ENABLE_IN_MP, NOT_FOUND_PAGE, REGISTER_PAGE, SOCIAL_LOGIN_PAGE } from './config'

let excludeListInited = false // 标记 EXCLUDE_LOGIN_PATH_LIST 是否已经根据 getAllPages('excludeLoginPath') 做过一次性补充（仅非开发环境）
/** 判断路径是否在 EXCLUDE_LOGIN_PATH_LIST 或页面的 excludeLoginPath 配置中 */
export function judgeIsExcludePath(path: string) {
  const isDev = import.meta.env.DEV
  if (!isDev) {
    // 非开发环境下，只初始化一次
    if (!excludeListInited) {
      const pages = getAllPages('excludeLoginPath')
      pages.forEach((page) => {
        if (!EXCLUDE_LOGIN_PATH_LIST.includes(page.path)) {
          EXCLUDE_LOGIN_PATH_LIST.push(page.path)
        }
      })
      excludeListInited = true
    }
    return EXCLUDE_LOGIN_PATH_LIST.includes(path)
  }
  const allExcludeLoginPages = getAllPages('excludeLoginPath') // dev 环境下，需要每次都重新获取，否则新配置就不会生效
  return EXCLUDE_LOGIN_PATH_LIST.includes(path) || (isDev && allExcludeLoginPages.some(page => page.path === path))
}

/** 放行路由，并同步 tabbar 高亮 */
function allowRoute(path: string) {
  tabbarStore.setAutoCurIdx(path)
  return true
}

const ENCODED_QUERY_COMPONENT_RE = /^(?:[\w.!~*'()-]|%[\da-f]{2})*$/i // 已编码查询参数的合法字符

/** 规范化查询参数编码，保留完整的已有编码 */
function encodeQueryComponent(value: string) {
  return ENCODED_QUERY_COMPONENT_RE.test(value) ? value : encodeURIComponent(value)
}

export const navigateToInterceptor = {
  // 注意，这里的url是 '/' 开头的，如 '/pages/index/index'，跟 'pages.json' 里面的 path 不同
  // 增加对相对路径的处理
  invoke({ url, query }: { url: string, query?: Record<string, string> }) {
    if (url === undefined) {
      return
    }
    let { path, query: _query } = parseUrlToObj(url)

    const myQuery = { ..._query, ...query }

    // 插件页面不参与普通页面路径校验
    if (url.startsWith('plugin://')) {
      path = url
    }
    else {
      // 处理相对路径
      if (!path.startsWith('/')) {
        const currentPath = getLastPage()?.route || ''
        const normalizedCurrentPath = currentPath.startsWith('/') ? currentPath : `/${currentPath}`
        const baseDir = normalizedCurrentPath.substring(0, normalizedCurrentPath.lastIndexOf('/'))
        path = `${baseDir}/${path}`
      }

      // 处理路由不存在的情况
      if (path !== '/' && !getAllPages().some(page => page.path === path)) {
        console.warn('路由不存在:', path)
        uni.navigateTo({ url: NOT_FOUND_PAGE })
        return false // 明确表示阻止原路由继续执行
      }
    }

    if ((!features.register && path === REGISTER_PAGE)
      || (!features.sms && (path === CODE_LOGIN_PAGE || path === FORGET_PASSWORD_PAGE))
      || (!features.social && path === SOCIAL_LOGIN_PAGE)) {
      uni.reLaunch({ url: useTokenStore().hasLogin ? HOME_PAGE : LOGIN_PAGE })
      return false
    }

    // 小程序里面使用平台自带的登录，则不走下面的逻辑
    if (isMp && !LOGIN_PAGE_ENABLE_IN_MP) {
      return allowRoute(path) // 明确表示允许路由继续执行
    }

    const tokenStore = useTokenStore().updateNowTime()

    // 不管黑白名单，登录了就直接去吧（但是当前不能是登录页）
    if (tokenStore.hasLogin) {
      if (path !== LOGIN_PAGE) {
        return allowRoute(path) // 明确表示允许路由继续执行
      } else {
        const url = myQuery.redirect || HOME_PAGE
        if (isPageTabbar(url)) {
          uni.switchTab({ url })
        } else {
          uni.navigateTo({ url })
        }
        return false // 明确表示阻止原路由继续执行
      }
    }
    let fullPath = path

    if (Object.keys(myQuery).length) {
      const queryString = Object.entries(myQuery)
        .map(([key, value]) => `${encodeQueryComponent(key)}=${encodeQueryComponent(value)}`)
        .join('&')
      fullPath += `?${queryString}`
    }
    const redirectQuery = `?redirect=${encodeURIComponent(fullPath)}`

    // #region 1/2 默认需要登录的情况(白名单策略) ---------------------------
    if (isNeedLoginMode) {
      // 需要登录里面的 EXCLUDE_LOGIN_PATH_LIST 表示白名单，可以直接通过
      if (judgeIsExcludePath(path)) {
        return allowRoute(path) // 明确表示允许路由继续执行
      }
      // 否则需要重定向到登录页
      else {
        if (path === LOGIN_PAGE) {
          return allowRoute(path) // 明确表示允许路由继续执行
        }
        toLoginPage({ queryString: redirectQuery })
        return false // 明确表示阻止原路由继续执行
      }
    }
    // #endregion 1/2 默认需要登录的情况(白名单策略) ---------------------------

    // #region 2/2 默认不需要登录的情况(黑名单策略) ---------------------------
    else {
      // 不需要登录里面的 EXCLUDE_LOGIN_PATH_LIST 表示黑名单，需要重定向到登录页
      if (judgeIsExcludePath(path)) {
        toLoginPage({ queryString: redirectQuery })
        return false // 修改为false，阻止原路由继续执行
      }
      return allowRoute(path) // 明确表示允许路由继续执行
    }
    // #endregion 2/2 默认不需要登录的情况(黑名单策略) ---------------------------
  },
}

export const routeInterceptor = {
  install() {
    uni.addInterceptor('navigateTo', navigateToInterceptor)
    uni.addInterceptor('reLaunch', navigateToInterceptor)
    uni.addInterceptor('redirectTo', navigateToInterceptor)
    uni.addInterceptor('switchTab', navigateToInterceptor)
  },
}
