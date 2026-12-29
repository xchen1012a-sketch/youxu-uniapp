import type { TabBar } from '@uni-helper/vite-plugin-uni-pages'
import type { CustomTabBarItem, NativeTabBarItem } from './types'

/**
 * tabbar 选择的策略，更详细的介绍见 tabbar.md 文件
 *
 * 温馨提示：本文件的任何代码更改了之后，都需要重新运行，否则 pages.json 不会更新导致配置不生效
 */
export const TABBAR_STRATEGY_MAP = {
  NO_TABBAR: 0, // 无 tabbar
  NATIVE_TABBAR: 1, // 完全原生 tabbar
  CUSTOM_TABBAR_WITH_CACHE: 2, // 有缓存自定义 tabbar
  CUSTOM_TABBAR_WITHOUT_CACHE: 3, // 无缓存自定义 tabbar
}

// 如果是使用 NO_TABBAR(0)，nativeTabbarList 和 customTabbarList 都不生效(里面的配置不用管)
// 如果是使用 NATIVE_TABBAR(1)，只需要配置 nativeTabbarList，customTabbarList 不生效
// 如果是使用 CUSTOM_TABBAR(2,3)，只需要配置 customTabbarList，nativeTabbarList 不生效
export const selectedTabbarStrategy = TABBAR_STRATEGY_MAP.CUSTOM_TABBAR_WITH_CACHE

export const nativeTabbarList: NativeTabBarItem[] = [
  {
    iconPath: 'static/tabbar/home.png',
    selectedIconPath: 'static/tabbar/homeHL.png',
    pagePath: 'pages/index/index',
    text: '首页',
  },
  {
    iconPath: 'static/tabbar/personal.png',
    selectedIconPath: 'static/tabbar/personalHL.png',
    pagePath: 'pages/user/index',
    text: '个人',
  },
]

export const customTabbarList: CustomTabBarItem[] = [
  // 动态图标类名同步加入 uno.config.ts 的 safelist。
  {
    text: '工作台',
    pagePath: 'pages/index/index',
    iconType: 'unocss',
    icon: 'i-carbon-application',
  },
  {
    text: '通讯录',
    pagePath: 'pages/contact/index',
    iconType: 'unocss',
    icon: 'i-carbon-group',
  },
  {
    text: '消息',
    pagePath: 'pages/message/index',
    iconType: 'unocss',
    icon: 'i-carbon-chat',
  },
  {
    text: '我的',
    pagePath: 'pages/user/index',
    iconType: 'unocss',
    icon: 'i-carbon-user',
  },
]

export const tabbarCacheEnable
  = [TABBAR_STRATEGY_MAP.NATIVE_TABBAR, TABBAR_STRATEGY_MAP.CUSTOM_TABBAR_WITH_CACHE].includes(selectedTabbarStrategy) // 是否启用 tabbar 缓存 NATIVE_TABBAR(1) 和 CUSTOM_TABBAR_WITH_CACHE(2) 时，需要tabbar缓存

export const customTabbarEnable
  = [TABBAR_STRATEGY_MAP.CUSTOM_TABBAR_WITH_CACHE, TABBAR_STRATEGY_MAP.CUSTOM_TABBAR_WITHOUT_CACHE].includes(selectedTabbarStrategy) // 是否启用自定义 tabbar CUSTOM_TABBAR(2,3) 时，启用自定义tabbar

export const needHideNativeTabbar = selectedTabbarStrategy === TABBAR_STRATEGY_MAP.CUSTOM_TABBAR_WITH_CACHE // 是否需要隐藏原生 tabbar CUSTOM_TABBAR_WITH_CACHE(2) 时，需要隐藏原生tabbar

const _tabbarList = customTabbarEnable ? customTabbarList.map(item => ({ text: item.text, pagePath: item.pagePath })) : nativeTabbarList
export const tabbarList = customTabbarEnable ? customTabbarList : nativeTabbarList

/**
 * 判断路径是否是 tabBar 页面
 * @param path 页面路径（支持带或不带 / 前缀）
 */
export function isTabBarPage(path: string): boolean {
  // 统一处理路径格式：去掉开头的 /
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path
  return tabbarList.some(item => item.pagePath === normalizedPath)
}

const _tabbar: TabBar = {
  // 只有微信小程序支持 custom。App 和 H5 不生效
  custom: selectedTabbarStrategy === TABBAR_STRATEGY_MAP.CUSTOM_TABBAR_WITH_CACHE,
  color: '#999999',
  selectedColor: '#018d71',
  backgroundColor: '#F8F8F8',
  borderStyle: 'black',
  height: '50px',
  fontSize: '10px',
  iconWidth: '24px',
  spacing: '3px',
  list: _tabbarList as unknown as TabBar['list'],
}

export const tabBar = tabbarCacheEnable ? _tabbar : {}
