export type PageState = 'loading' | 'ready' | 'failed' | 'missing' | 'forbidden'

export function loadFailure(error: unknown): 'failed' | 'forbidden' {
  if (error && typeof error === 'object') {
    if (('code' in error && error.code === 403) || ('statusCode' in error && error.statusCode === 403)) return 'forbidden'
  }
  return 'failed'
}

export function hasFilter(data: object): boolean {
  return Object.values(data).some((value) => {
    if (Array.isArray(value)) return hasFilter(value)
    return value != null && String(value).trim() !== ''
  })
}

/** 包括异步校验阶段在内，同一表单只能提交一次。 */
export function runOnce<T extends unknown[]>(action: (...args: T) => Promise<void>) {
  let busy = false
  return async (...args: T) => {
    if (busy) return
    busy = true
    try {
      await action(...args)
    } finally {
      busy = false
    }
  }
}
