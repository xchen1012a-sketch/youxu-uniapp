import type { CustomRequestOptions, IResponse } from '@/http/types'
import { useTokenStore } from '@/store/token'
import { useUserStore } from '@/store/user'
import { ApiEncrypt } from '@/utils/encrypt'
import { requestPolicy } from './policy'
import { ResultEnum, ShowMessage } from './tools/enum'

function send(options: CustomRequestOptions) {
  return new Promise<UniApp.RequestSuccessCallbackResult>((resolve, reject) => {
    uni.request({
      ...options,
      dataType: 'json',
      // #ifndef MP-WEIXIN
      responseType: 'json',
      // #endif
      success: resolve,
      fail: reject,
    })
  })
}

function decode<T>(res: UniApp.RequestSuccessCallbackResult): IResponse<T> {
  const key = ApiEncrypt.getEncryptHeader()
  if (typeof res.data === 'string' && (res.header?.[key] === 'true' || res.header?.[key.toLowerCase()] === 'true')) {
    return ApiEncrypt.decryptResponse(res.data)
  }
  return res.data as IResponse<T>
}

/** 请求从发出到重试及交付都必须属于同一会话。每个调用最多重发一次。 */
export async function http<T>(options: CustomRequestOptions): Promise<T> {
  const user = useUserStore()
  const tokens = useTokenStore()
  const version = user.sessionVersion()
  const policy = requestPolicy(options)
  function notify(title: string) {
    if (!options.hideErrorToast) uni.showToast({ icon: 'none', title })
  }

  for (let attempt = 0; ; attempt++) {
    user.assertSession(version)
    const sent = tokens.updateNowTime().validToken
    let res: UniApp.RequestSuccessCallbackResult
    try {
      res = await send(options)
    } catch (error) {
      user.assertSession(version)
      notify('网络错误，换个网络试试')
      throw error
    }
    user.assertSession(version)
    const data = decode<T>(res)
    const ok = res.statusCode >= 200 && res.statusCode < 300
    if (res.statusCode === 401 || (ok && data?.code === 401)) {
      if (!policy.retry || !tokens.hasLogin) {
        if (!policy.external && !options.hideErrorToast && !tokens.hasLogin) notify(data?.msg || '请重新登录')
        throw ok ? data : res
      }
      const current = tokens.updateNowTime().validToken
      if (attempt > 0) {
        if (current === sent) tokens.expireSession(version)
        throw res
      }
      // 较晚到达的旧 401 可以直接使用并发请求刚刚换取的令牌。
      if (!current || current === sent) await tokens.refreshToken()
      continue
    }
    if (!ok) {
      notify(data?.msg || data?.message || ShowMessage(res.statusCode))
      throw res
    }
    if (options.original) return data as unknown as T
    if (!data || typeof data !== 'object') {
      notify('请求错误')
      throw res
    }
    if (data.code !== ResultEnum.Success0 && data.code !== ResultEnum.Success200) {
      notify(data.msg || data.message || '请求错误')
      throw data
    }
    return options.returnRawResponse ? data as unknown as T : data.data
  }
}

/**
 * GET 请求
 * @param url 后台地址
 * @param query 请求query参数
 * @param header 请求头，默认为json格式
 * @param options 其他配置项
 * @returns
 */
export function httpGet<T>(url: string, query?: Record<string, any>, header?: Record<string, any>, options?: Partial<CustomRequestOptions>) {
  return http<T>({
    url,
    query,
    method: 'GET',
    header,
    ...options,
  })
}

/**
 * POST 请求
 * @param url 后台地址
 * @param data 请求body参数
 * @param query 请求query参数，post请求也支持query，很多微信接口都需要
 * @param header 请求头，默认为json格式
 * @param options 其他配置项
 * @returns
 */
export function httpPost<T>(url: string, data?: Record<string, any>, query?: Record<string, any>, header?: Record<string, any>, options?: Partial<CustomRequestOptions>) {
  return http<T>({
    url,
    query,
    data,
    method: 'POST',
    header,
    ...options,
  })
}

/**
 * PUT 请求
 */
export function httpPut<T>(url: string, data?: Record<string, any>, query?: Record<string, any>, header?: Record<string, any>, options?: Partial<CustomRequestOptions>) {
  return http<T>({
    url,
    data,
    query,
    method: 'PUT',
    header,
    ...options,
  })
}

/**
 * DELETE 请求（无请求体，仅 query）
 */
export function httpDelete<T>(url: string, data?: Record<string, any>, query?: Record<string, any>, header?: Record<string, any>, options?: Partial<CustomRequestOptions>) {
  return http<T>({
    url,
    data,
    query,
    method: 'DELETE',
    header,
    ...options,
  })
}

// 支持与 axios 类似的API调用
http.get = httpGet
http.post = httpPost
http.put = httpPut
http.delete = httpDelete
