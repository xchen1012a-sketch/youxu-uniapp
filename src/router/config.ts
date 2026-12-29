/** 登录策略 */
export const LOGIN_STRATEGY_MAP = {
  DEFAULT_NO_NEED_LOGIN: 0, // 黑名单策略，默认可以进入APP
  DEFAULT_NEED_LOGIN: 1, // 白名单策略，默认不可以进入APP，需要强制登录
}
export const LOGIN_STRATEGY = LOGIN_STRATEGY_MAP.DEFAULT_NEED_LOGIN
export const isNeedLoginMode
  = LOGIN_STRATEGY === LOGIN_STRATEGY_MAP.DEFAULT_NEED_LOGIN

export const LOGIN_PAGE = '/pages-core/auth/login'
export const REGISTER_PAGE = '/pages-core/auth/register'
export const CODE_LOGIN_PAGE = '/pages-core/auth/code-login'
export const FORGET_PASSWORD_PAGE = '/pages-core/auth/forget-password'
export const SOCIAL_LOGIN_PAGE = '/pages-core/auth/social-login/index' // 三方登录回调页
export const NOT_FOUND_PAGE = '/pages-core/error/404'
export const ONLY_PC_PAGE = '/pages-core/error/pc-only'

// 排除在外的列表，白名单策略指白名单列表，黑名单策略指黑名单列表
export const EXCLUDE_LOGIN_PATH_LIST: string[] = []

// 在小程序里面是否使用H5的登录页，默认为 false
// 如果为 true 则复用 h5 的登录逻辑
export const LOGIN_PAGE_ENABLE_IN_MP = true
