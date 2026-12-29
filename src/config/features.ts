import { readFeatures } from './options'

// 只引用允许进入客户端的配置字段。
export const features = readFeatures({
  VITE_APP_TENANT_ENABLE: import.meta.env.VITE_APP_TENANT_ENABLE,
  VITE_APP_CAPTCHA_ENABLE: import.meta.env.VITE_APP_CAPTCHA_ENABLE,
  VITE_APP_PROXY_ENABLE: import.meta.env.VITE_APP_PROXY_ENABLE,
  VITE_APP_REGISTER_ENABLE: import.meta.env.VITE_APP_REGISTER_ENABLE,
  VITE_APP_SMS_ENABLE: import.meta.env.VITE_APP_SMS_ENABLE,
  VITE_APP_SOCIAL_ENABLE: import.meta.env.VITE_APP_SOCIAL_ENABLE,
})
