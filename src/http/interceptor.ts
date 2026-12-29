/* eslint-disable brace-style */
import type { CustomRequestOptions } from '@/http/types'
import { features } from '@/config/features'
import { useTokenStore, useUserStore } from '@/store'
import { getEnvBaseUrl } from '@/utils'
import { ApiEncrypt } from '@/utils/encrypt'
import { isPositiveId } from '@/utils/id'

import { requestPolicy } from './policy'
import { stringifyQuery } from './tools/queryString'

// 请求基准地址
const baseUrl = getEnvBaseUrl()

const httpInterceptor = {
  // 拦截前触发
  invoke(options: CustomRequestOptions) {
    // 接口请求支持通过 query 参数配置 queryString
    if (options.query) {
      const queryStr = stringifyQuery(options.query)
      if (options.url.includes('?')) {
        options.url += `&${queryStr}`
      }
      else {
        options.url += `?${queryStr}`
      }
    }
    // 外部地址不带令牌和租户标识；调用方未指定时按地址判断，须在拼接代理前缀前判断
    const policy = requestPolicy(options)
    // 非 http 开头需拼接地址
    if (!options.url.startsWith('http')) {
      // #ifdef H5
      if (features.proxy) {
        // 自动拼接代理前缀
        options.url = import.meta.env.VITE_APP_PROXY_PREFIX + options.url
      }
      else {
        options.url = baseUrl + options.url
      }
      // #endif
      // 非H5正常拼接
      // #ifndef H5
      options.url = baseUrl + options.url
      // #endif
      // TIPS: 如果需要对接多个后端服务，也可以在这里处理，拼接成所需要的地址
    }
    // 1. 请求超时
    options.timeout = options.timeout ?? 60000 // 60s；调用方显式传入时保留，例如 AI 同步生成
    // 2. （可选）添加小程序端请求头标识
    options.header = {
      ...options.header,
    }
    delete options.header.isToken
    if (policy.external) return options
    if (policy.skip) {
      delete options.header.Authorization
      delete options.header.authorization
    }
    const token = policy.attach ? useTokenStore().updateNowTime().validToken : ''
    if (token) options.header.Authorization = `Bearer ${token}`
    if (features.tenant && !policy.lookup) {
      const tenantId = useUserStore().tenantId
      if (tenantId != null && !isPositiveId(tenantId)) {
        throw new Error('请选择有效租户')
      }
      if (tenantId) {
        options.header['tenant-id'] = tenantId
      }
      const visitTenantId = useUserStore().visitTenantId
      if (token && visitTenantId != null && !isPositiveId(visitTenantId)) {
        throw new Error('请选择有效访问租户')
      }
      if (token && visitTenantId) {
        options.header['visit-tenant-id'] = visitTenantId
      }
    }

    // 5. 是否 API 加密
    if (options.isEncrypt) {
      try {
        // 加密请求数据
        if (options.data) {
          options.data = ApiEncrypt.encryptRequest(options.data)
          // 设置加密标识头
          options.header[ApiEncrypt.getEncryptHeader()] = 'true'
        }
      } catch (error) {
        console.error('请求数据加密失败:', error)
        throw error
      }
    }

    return options
  },
}

export const requestInterceptor = {
  install() {
    // 拦截 request 请求
    uni.addInterceptor('request', httpInterceptor)
    // 拦截 uploadFile 文件上传
    uni.addInterceptor('uploadFile', httpInterceptor)
  },
}
