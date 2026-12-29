/// <reference types="vite/client" />
/// <reference types="vite-svg-loader" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent<{}, {}, any>
  export default component
}

interface ImportMetaEnv {
  /** 网站标题，应用名称 */
  readonly VITE_APP_TITLE: string
  /** 服务端口号 */
  readonly VITE_APP_PORT: string
  /** 后台接口地址 */
  readonly VITE_SERVER_BASEURL: string
  /** 微信小程序开发版后台接口地址，不配置则使用 VITE_SERVER_BASEURL */
  readonly VITE_SERVER_BASEURL__WEIXIN_DEVELOP?: string
  /** 微信小程序体验版后台接口地址，不配置则使用 VITE_SERVER_BASEURL */
  readonly VITE_SERVER_BASEURL__WEIXIN_TRIAL?: string
  /** 微信小程序正式版后台接口地址，不配置则使用 VITE_SERVER_BASEURL */
  readonly VITE_SERVER_BASEURL__WEIXIN_RELEASE?: string
  /** H5是否需要代理 */
  readonly VITE_APP_PROXY_ENABLE: 'true' | 'false'
  /** H5是否需要代理，需要的话有个前缀 */
  readonly VITE_APP_PROXY_PREFIX: string
  readonly VITE_APP_TENANT_ENABLE: 'true' | 'false'
  readonly VITE_APP_CAPTCHA_ENABLE: 'true' | 'false'
  readonly VITE_APP_REGISTER_ENABLE: 'true' | 'false'
  readonly VITE_APP_SMS_ENABLE: 'true' | 'false'
  readonly VITE_APP_SOCIAL_ENABLE: 'true' | 'false'
  /** 是否清除console */
  readonly VITE_DELETE_CONSOLE: string
  readonly VITE_UPLOAD_TYPE: 'server' | 'client'
  readonly VITE_STATIC_BASEURL: string
  readonly VITE_APP_DEFAULT_LOGIN_USERNAME?: string
  readonly VITE_APP_DEFAULT_LOGIN_PASSWORD?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare const __VITE_APP_PROXY__: 'true' | 'false'
